"""Import Royal Enfield combined parts catalogues (one book, many bikes) into the app's catalogue JSON.

usage: python tools/import_combined.py uce|retired "<pdf>"
needs: pip install pymupdf

import_catalogue.py reads books that are one bike each. These books list several bikes side by side:
the UCE 2015 book prints one part number per bike column; the retired-models book prints one number with a
dot under every model it fits. Either way the reader first produces rows tagged with the bikes they fit,
then writes one book per bike in the same shape import_catalogue.py writes, so the app needs no new code path.
Drawings are rendered once per book into apps/web/private/diagrams/<book>/ and shared by its bikes.

Pages are read on all CPU cores (the slow step is table detection). Set IMPORT_CACHE=<folder> to keep the page
read between runs. Stops with a list of problems instead of guessing: a wrong part number is a wrong order.
"""

import json
import os
import re
import sys
from multiprocessing import Pool
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "apps/web/src/server/catalog/data"
DRAWINGS = ROOT / "apps/web/private/diagrams"

GREY = 15132390  # a withdrawn number is printed light grey: not serviced, never imported as orderable
# a lowercase suffix ("590288/a") is a typo the book prints; kept as printed, like import_catalogue.py does for its own
PART_NO = re.compile(r"^([A-Z]{1,3}\d{5,8}|\d{6,8})(/[A-Za-z0-9]\d?)?$")
# the retired book also prints a bare letter suffix ("500214F"): kept as printed
PART_NO_RETIRED = re.compile(r"^(" + PART_NO.pattern[1:-1] + r"|\d{6}[A-Z])$")
# the same part printed two ways: the other books' spelling wins, so one part stays one product (the app tests for this)
ALIASES = {"590288/a": "590288/A", "140542": "140542/-"}
CALLOUT = re.compile(r"^(\d{1,3}[a-z]?|[a-z]|A\d{1,2})$")
TITLE = re.compile(r"^(\d\d)-(\d\d)\s+(.+)$")
SKIP_GROUPS = {"00", "10", "11"}  # indexes and the service-bulletin checklist hold no parts
SKIP_TITLES = re.compile(r"(?i)special tools")  # dealer tools, not sold (docs/07 §1)
# one part-number column for every bike, two blocks side by side (the rider tool kit page)
TWO_UP = ["KEY No.", "Part Number", "DESCRIPTION", "QTY.", "REMARKS"] * 2
WORKERS = min(20, os.cpu_count() or 1)

# header_y: where a page's title band and its rule end (the drawing starts below); title_y: titles sit above this
# The UCE book prints one part number per bike column; its columns, in order, are the bikes below.
UCE = {
    "book": "uce-2015",
    "sourceRef": "UCE Models Parts Catalogue, July 2015",
    "header": ["KEY No.", "BULLET 350UCE(KS)", "BULLET 350UCE(ES)", "ELECTRA 350UCE(ES)", "CLASSIC 350", "CLASSIC 500 EFI", "DESCRIPTION", "QTY.", "REMARKS", "MOQ Nos."],
    "bikes": ["bullet-350-uce-ks", "bullet-350-uce-es", "electra-350-uce-es", "classic-350-uce", "classic-500-efi-uce"],
    "first": 5, "header_y": 128, "title_y": 108, "width": 792.0, "height": 612.0,
}
# The retired-models book prints one new/old part number and a bullet under every model it fits. Its model columns
# (page 4's code chart), left to right. "A350" is one column for the 4S and 5S Machismo A350, so it is one bike.
RETIRED = {
    "book": "retired-2025",
    "sourceRef": "Retired Models Parts Catalogue, December 2025",
    "bikes": ["bullet-350-std", "deluxe-dlx", "machismo-mac", "campus-cam", "electra-4s-ks", "electra-4s-es", "electra-5s-ks", "electra-5s-es",
              "bullet-500", "lightning-500", "lightning-535", "lightning-535-es", "machismo-a350", "machismo-a500", "thunderbird-ks", "thunderbird-es"],
    # left edge of each of the 16 model columns and the right edge of the last, as ruled on every table page
    "columns": [378, 395, 412, 429, 446, 463, 481, 497, 515, 530, 547, 564, 581, 603, 624, 639, 653],
    # key | New | Old | Description | Qty | 16 models | Remarks | MOQ: the template's column edges. Some pages' ruling merges columns,
    # so cells are built from these, not from what table detection found
    "x": [29.3, 45, 88, 131, 361, 378, 395, 412, 429, 446, 463, 481, 497, 515, 530, 547, 564, 581, 603, 624, 639, 653, 744, 764],
    "first": 5, "header_y": 90, "title_y": 85, "width": 792.0, "height": 612.0,
}
# printed that way in the book and not found anywhere else: kept as printed (see docs/decisions/006)
AS_PRINTED = {"50023/C"}
# titles are printed in capitals; "Cylnder" and "Instruement" are the book's typos and would hide the section from search
TITLE_FIXES = {"CYLNDER": "CYLINDER", "INSTRUEMENT": "INSTRUMENT"}
UPPER = {"Rh": "RH", "Lh": "LH", "Acg": "ACG", "Rop": "ROP", "Pav": "PAV", "Cv": "CV", "Vm": "VM", "Bs": "BS", "Ufsl": "UFSL", "Tci": "TCI", "Cdi": "CDI", "S": "S", "T": "T", "I": "I", "Ii": "II", "Iii": "III", "Iv": "IV"}

_doc = None


def read_page(args):
    """One page as plain data: every text span, and the ruled tables when the page has a table header."""
    global _doc
    pdf, i = args
    if _doc is None:
        _doc = pymupdf.open(pdf)
    page = _doc[i]
    spans = [(s["text"].strip(), tuple(s["bbox"]), s["flags"], s["color"])
             for b in page.get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"] if s["text"].strip()]
    has_header = any(t.lower() in ("description", "part numbers", "part number") for t, *_ in spans)
    tables = [{"bbox": tuple(t.bbox), "rows": [[tuple(c) if c else None for c in r.cells] for r in t.rows]}
              for t in (page.find_tables().tables if has_header else [])]
    # fitment bullets are a small bitmap placed once per mark: where each one sits
    marks = [[round(b[0], 1), round(b[1], 1), round(b[2], 1), round(b[3], 1), im["xref"]] for im in (page.get_image_info(xrefs=True) if tables else [])
             for b in [im["bbox"]] if 2.5 <= b[2] - b[0] <= 12 and 2.5 <= b[3] - b[1] <= 12]
    return i, {"spans": spans, "tables": tables, "images": len(page.get_images()), "marks": marks}


def read_pages(pdf):
    cache = Path(os.environ["IMPORT_CACHE"]) / (Path(pdf).stem + ".json") if os.environ.get("IMPORT_CACHE") else None
    if cache and cache.exists():
        return {int(i): p for i, p in json.loads(cache.read_text(encoding="utf-8")).items()}
    n = pymupdf.open(pdf).page_count
    with Pool(WORKERS) as pool:
        pages = dict(pool.imap_unordered(read_page, [(str(pdf), i) for i in range(n)], chunksize=4))
    if cache:
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_text(json.dumps(pages), encoding="utf-8")
    return pages


def cell_spans(spans, cell):
    if not cell:
        return []
    x0, y0, x1, y1 = cell
    # a span belongs to the column it starts in: a 3-character key ("A10") is centred over the next column's edge
    inside = [s for s in spans if x0 - 1.5 <= s[1][0] < x1 - 1.5 and y0 - 1 <= (s[1][1] + s[1][3]) / 2 <= y1 + 1]
    return sorted(inside, key=lambda s: (round(s[1][1]), s[1][0]))


def cell_text(spans, cell):
    return " ".join(s[0] for s in cell_spans(spans, cell))


def page_title(spans, previous, title_y):
    """('01-55', 'Cylinder & Head Assembly') from the title band, or None. Some pages carry a stale second title under the real one."""
    found = [(s, TITLE.match(s[0])) for s in spans if s[1][1] < title_y and TITLE.match(s[0])]
    if not found:
        return None
    # the real title is the one the previous page already had, else the right-most, else the highest
    found.sort(key=lambda f: (f[1].group(1) + "-" + f[1].group(2) != previous, -round(f[0][1][0]), f[0][1][1]))
    m = found[0][1]
    return f"{m.group(1)}-{m.group(2)}", " ".join(m.group(3).split()), len(found) > 1


def tidy(title):
    """'CRANK SHAFT ASSEMBLY (S)' -> 'Crank Shaft Assembly (S)'; titles already in mixed case are left alone."""
    if not title.isupper():
        return title
    title = " ".join(TITLE_FIXES.get(w, w) for w in title.split())
    words = " ".join(w.capitalize() if w.isalpha() else w.title() for w in title.split()).split()
    return " ".join(UPPER.get(re.sub(r"[^A-Za-z]", "", w), w) if re.sub(r"[^A-Za-z]", "", w) in UPPER else w for w in words)


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def expand_members(spec):
    """'2 to 15' / 'a to d,l to p' / '23 & A8 37' -> list of keys."""
    if "Page" in spec or "xcept" in spec:  # "in Page No. 31", "All Except 4": no list of keys to give
        return []
    spec = re.sub(r"\(?Qty\.?\s*\d+\s*Nos\.?|[()]|\d+\s*cc", " ", spec)  # "(Qty. 2 Nos.17,18 & 40)": the quantity note is not a key
    spec = re.sub(r"\s*\bto(?![a-z])\s*", "~", spec)  # also "1 to10", as the book prints it
    keys = []
    for token in re.split(r"[,&\s]+", spec):
        if "~" in token:
            a, b = token.split("~")[:2]
            if a.isdigit() and b.isdigit():
                keys += [str(n) for n in range(int(a), int(b) + 1)]
            elif len(a) == 1 and len(b) == 1:
                keys += [chr(c) for c in range(ord(a), ord(b) + 1)]
        elif token:
            keys.append(token)
    return keys


def read_drawing(spans, width, height, hy):
    """Callout positions, and which keys each assembly (A1...) is made of."""
    found = [(t, pymupdf.Rect(b)) for t, b, flags, _ in spans if b[1] > hy and not flags & 1]
    used, assemblies = set(), {}
    for i, (text, box) in enumerate(found):
        if text != "Key Nos.":
            continue
        used.add(i)
        mid = (box.x0 + box.x1) / 2
        lines, bottom = [], box.y1
        for j, (t, r) in sorted(enumerate(found), key=lambda x: x[1][1].y0):
            if j != i and r.y0 >= box.y1 - 2 and r.y0 - bottom < 6 and abs((r.x0 + r.x1) / 2 - mid) < 30:
                lines.append(t)
                used.add(j)
                bottom = r.y1
        above = [(box.y0 - r.y1, j, t) for j, (t, r) in enumerate(found)
                 if re.match(r"^A\d+$", t) and -2 < box.y0 - r.y1 < 25 and abs((r.x0 + r.x1) / 2 - mid) < 20]
        if above:
            _, j, name = min(above)
            used.add(j)
            assemblies[name] = expand_members(" ".join(lines))
    top, h = hy, height - hy
    callouts = [{"key": t, "x": round((r.x0 + r.x1) / 2 / width, 4), "y": round(((r.y0 + r.y1) / 2 - top) / h, 4)}
                for i, (t, r) in enumerate(found) if i not in used and CALLOUT.match(t)]
    return callouts, assemblies


def render(args):
    pdf, i, path, hy = args
    global _doc
    if _doc is None:
        _doc = pymupdf.open(pdf)
    page = _doc[i]
    page.get_pixmap(dpi=130, clip=pymupdf.Rect(0, hy, page.rect.width, page.rect.height), colorspace=pymupdf.csGRAY).save(path)


def sections(pages, spec):
    """Pages grouped by the group number in their title band: [{id, group, title, page, tables: [...], drawings: [...]}]."""
    out, previous = [], None
    for i in range(spec["first"], max(pages) + 1):
        spans = pages[i]["spans"]
        t = page_title(spans, previous, spec["title_y"])
        if not t:
            continue
        group, title, doubled = t
        raw = title
        title = tidy(title)
        if group[:2] in SKIP_GROUPS or SKIP_TITLES.search(title):
            previous = None
            continue
        if doubled:
            print(f"p{i + 1}: two titles on the page, read it as '{group} {title}'")
        previous = group
        if not out or (out[-1]["group"], out[-1]["raw"]) != (group, raw):
            out.append({"id": slug(f"{group} {title}"), "group": group, "title": title, "raw": raw, "page": i + 1, "pages": [], "rows": []})
        out[-1]["pages"].append(i)
    return out


def lines_of(spans):
    """Spans of one cell as [(y, text, all_grey)], one per printed line. A suffix ("/D") can sit a hair off the line: lines are
    grouped by height first and read left to right, and spans that touch are joined without a space."""
    out = []
    # the "superscript" flag is set on ordinary text in these books ("Valve spring"), so it is not used to drop anything
    for s in sorted(spans, key=lambda s: (s[1][1] + s[1][3]) / 2):
        y = (s[1][1] + s[1][3]) / 2
        if out and abs(out[-1][0] - y) < 3:
            out[-1][1].append(s)
        else:
            out.append((y, [s]))
    lines = []
    for y, group in out:
        text = ""
        last = None
        for s in sorted(group, key=lambda s: s[1][0]):
            text += ("" if last is not None and s[1][0] - last < 2 else " ") + s[0]
            last = s[1][2]
        lines.append((y, text.strip(), all(s[3] == GREY for s in group)))
    return lines


def parts_in_row(cols, anchors, extra=()):
    """One ruled row can hold several parts (a kit's key is one tall merged cell). A part is a printed line in an anchor column
    (part number, quantity, bullet); every other line goes to the nearest part, which also catches a description printed in
    two lines either side of its number. Returns None when the row has no anchor line, else [(y, [lines per column])]."""
    ys = []
    for y in sorted([y for k in anchors for y, _, _ in cols[k]] + list(extra)):
        if not ys or y - ys[-1] >= 7:  # a part's number, quantity and bullets sit within a few points; two parts are 12 or more apart
            ys.append(y)
    if not ys:
        return None
    parts = [[[] for _ in cols] for _ in ys]
    for k, c in enumerate(cols):
        for y, text, grey in c:
            parts[min(range(len(ys)), key=lambda j: abs(ys[j] - y))][k].append((y, text, grey))
    return list(zip(ys, parts))


def key_labels(spans, table):
    """Key labels of a table, top to bottom: [(y, text)] from the key column. The key cell is merged over a part's rows, so its
    label sits wherever the cell's middle is; it is matched to parts by assign_keys, not by the row it happens to fall in."""
    box = next((r[0] for r in table["rows"][1:] if r[0]), None)
    if not box:
        return []
    labels = [((s[1][1] + s[1][3]) / 2, s[0]) for s in spans if box[0] - 1.5 <= s[1][0] < box[2] - 1.5
              and s[1][1] > table["rows"][0][1][1] and CALLOUT.match(s[0])]
    return sorted(labels)


def assign_keys(ys, labels, starts):
    """Split parts (their heights, top to bottom) into one contiguous group per key label, each group centred as near its label as
    possible. Returns (key per part, how far a label lies beyond its group), or None when there are more labels
    than parts. A group can only begin at a part whose ruled row starts a key cell (starts[i]): that is the table's own evidence of
    where one key's block ends and the next begins."""
    n, m = len(ys), len(labels)
    if m == 0 or m > n:
        return None
    pre = [0.0]
    for y in ys:
        pre.append(pre[-1] + y)
    cost = lambda i, j, k: ((pre[j] - pre[i]) / (j - i) - labels[k][0]) ** 2
    inf = float("inf")
    best = [[inf] * (n + 1) for _ in range(m + 1)]
    back = [[0] * (n + 1) for _ in range(m + 1)]
    best[0][0] = 0.0
    for k in range(m):
        for j in range(k + 1, n + 1):
            for i in range(k, j):
                if i and not starts[i]:
                    continue
                c = best[k][i] + cost(i, j, k)
                if c < best[k + 1][j]:
                    best[k + 1][j], back[k + 1][j] = c, i
    if best[m][n] == inf:
        return None
    keys, worst, j = [None] * n, 0.0, n
    for k in range(m, 0, -1):
        i = back[k][j]
        for x in range(i, j):
            keys[x] = labels[k - 1][1]
        # a block can run on to the next page, so its label need not be centred; it must lie among its parts
        worst = max(worst, ys[i] - labels[k - 1][0], labels[k - 1][0] - ys[j - 1])
        j = i
    return keys, worst


def put_keys(rows, spans, table, problems, pageno):
    """Fill row['key'] for a table's rows from its key labels."""
    if not rows:
        return
    labels = key_labels(spans, table)
    found = assign_keys([r["y"] for r in rows], labels, [r["start"] for r in rows])
    if found is None:  # the ruling does not show each key's block (two key cells read as one): match by position alone
        found = assign_keys([r["y"] for r in rows], labels, [True] * len(rows))
        if found:
            print(f"p{pageno}: key blocks are not all ruled, keys matched by position only")
    if found is None:
        problems.append(f"p{pageno}: {len(key_labels(spans, table))} key labels for {len(rows)} parts: cannot match them")
        return
    keys, worst = found
    if worst > 10:
        problems.append(f"p{pageno}: a key label sits {round(worst)}pt outside the parts it was matched to, check the keys by eye")
    for r, k in zip(rows, keys):
        r["key"] = k


def joined(lines):
    return " ".join(" ".join(t.split()) for _, t, _ in sorted(lines))


def read_rows(spans, table, header, bikes, problems, pageno):
    """Rows of one table as {key, desc, qty, remarks, numbers: {bike: part number}, greyed: [bike]}.

    A ruled row can hold several parts (the key cell is one tall merged cell), so rows are split by printed line:
    a line with a part number or a quantity starts a part, a line without one continues the part above it."""
    head = [" ".join(cell_text(spans, c).split()) for c in table["rows"][0]]
    if head == TWO_UP:
        return read_two_up(spans, table, bikes, problems, pageno)
    if head != header:
        problems.append(f"p{pageno}: table header {head} is not the expected {header}")
        return []
    n = len(bikes)
    rows, key = [], ""
    for cells in table["rows"][1:]:
        cols = [lines_of(cell_spans(spans, c)) for c in cells]
        found = parts_in_row(cols, list(range(1, 1 + n)) + [n + 2])
        if found is None:
            text = [joined(c) for c in cols]
            if rows and rows[-1]["page"] == pageno and any(text):
                rows[-1]["desc"] = (rows[-1]["desc"] + " " + text[n + 1]).strip()  # wrapped text under the part
                rows[-1]["remarks"] = ((rows[-1]["remarks"] or "") + " " + text[n + 3]).strip() or None
            continue
        for j, (y, part) in enumerate(found):
            numbers, greyed = {}, []
            for bike, lines in zip(bikes, part[1:1 + n]):
                t = joined(lines)
                if not t or t == "NA":  # "NA": the book says this bike has no such part
                    continue
                if all(g for _, _, g in lines):
                    greyed.append(bike)
                elif PART_NO.match(t):
                    numbers[bike] = ALIASES.get(t, t)
                else:
                    problems.append(f"p{pageno} y={round(y)}: bad part number {t!r} under {bike}")
            desc, qty, remarks = (joined(part[n + 1 + k]) for k in range(3))
            if (numbers or greyed) and not desc:
                problems.append(f"p{pageno} y={round(y)}: part numbers but no description")
            if qty and qty != "-" and not qty.isdigit():
                problems.append(f"p{pageno} y={round(y)}: bad qty {qty!r}")
            # MOQ is RE's dealer pack data: never shown to customers (docs/07 §1), so not stored
            rows.append({"key": "", "y": y, "start": j == 0 and cells[0] is not None, "desc": desc, "qty": int(qty) if qty.isdigit() else None,
                         "remarks": remarks or None, "numbers": numbers, "greyed": greyed, "page": pageno})
    put_keys(rows, spans, table, problems, pageno)
    return rows


def read_two_up(spans, table, bikes, problems, pageno):
    """The rider tool kit: only the kit (A1) has a number the shop can sell; its tools are printed greyed."""
    rows = []
    for cells in table["rows"][1:]:
        for half in (cells[:5], cells[5:]):
            text = [" ".join(cell_text(spans, c).split()) for c in half]
            grey = all(s[3] == GREY for s in cell_spans(spans, half[1])) if half[1] else False
            if not text[1] or grey:
                continue
            if not PART_NO.match(text[1]):
                problems.append(f"p{pageno} key {text[0]}: bad part number {text[1]!r}")
            rows.append({"key": text[0], "desc": text[2], "qty": int(text[3]) if text[3].isdigit() else None, "remarks": text[4] or None,
                         "numbers": {b: text[1] for b in bikes}, "greyed": [], "page": pageno})
    return rows


def read_retired_rows(spans, table, marks, problems, pageno):
    """Rows of one retired-book table: {key, desc, qty, remarks, new, old, fits: [bike ids]}.

    Cells: key | New | Old | Description | Qty | 16 model columns | Remarks | MOQ. A bullet is a small image: the model it
    belongs to is the column its centre falls in, so a row's fits are read by position, never by counting."""
    spec = RETIRED
    cols = spec["columns"]
    x = spec["x"]
    real = [r for r in table["rows"][1:] if len(r) == 23 and all(r[5:21])]
    for r in real[:1]:  # where table detection did find the model cells, they must sit where the template says
        grid = [c[0] for c in r[5:21]] + [r[20][2]]
        if any(abs(a - b) > 2.5 for a, b in zip(grid, cols)):
            problems.append(f"p{pageno}: model columns sit at {[round(v) for v in grid]}, not {cols}: bullets would be read under the wrong model")
            return []
    # one cell per column per ruled row, from the template's edges and the row's own height
    # (the key cell is merged over several rows, so its height is not the row's: take it from the description or quantity cell)
    tall, begins = [], []
    for r in table["rows"]:
        box = next((r[k] for k in (3, 4, 1, 2) if len(r) > k and r[k]), None)
        if box and (box[1], box[3]) not in tall:
            tall.append((box[1], box[3]))
            begins.append(bool(r[0]))  # a row whose key cell is None continues the key cell above it
    table = {"rows": [[(x[k], y0, x[k + 1], y1) for k in range(23)] for y0, y1 in tall]}
    rows, key, stray = [], "", [m for m in marks]
    body = False  # some pages' header is two ruled rows ("New" / "Old" and the model labels): skip rows until the first part
    for row_no, cells in enumerate(table["rows"][1:], 1):
        words = [" ".join(t for _, t, _ in lines_of(cell_spans(spans, cells[k]))) for k in (1, 2, 3, 4)]
        if not body and all(w in ("", "New", "Old", "Description", "Qty.") for w in words) and not any(
                cells[k] and any(cells[k][1] <= (m[1] + m[3]) / 2 <= cells[k][3] for m in marks) for k in (1, 3, 4)):
            continue
        body = True
        box = next((c for c in (cells[3], cells[4], cells[1]) if c), None)
        if not box:
            continue
        y0, y1 = box[1], box[3]
        cols_text = [lines_of(cell_spans(spans, c)) for c in cells]
        mine = [m for m in marks if y0 <= (m[1] + m[3]) / 2 <= y1]
        for m in mine:
            if m in stray:
                stray.remove(m)
        found = parts_in_row(cols_text, [1, 2, 4], [(m[1] + m[3]) / 2 for m in mine])
        if found is None:
            if rows and rows[-1]["page"] == pageno and (cols_text[3] or cols_text[21]):
                rows[-1]["desc"] = (rows[-1]["desc"] + " " + joined(cols_text[3])).strip()  # wrapped text under the part
                rows[-1]["remarks"] = ((rows[-1]["remarks"] or "") + " " + joined(cols_text[21])).strip() or None
            continue
        for j, (y, part) in enumerate(found):
            new, old, desc, qty, remarks = (joined(part[k]) for k in (1, 2, 3, 4, 21))
            fits = []
            for m in mine:
                if min(range(len(found)), key=lambda n: abs(found[n][0] - (m[1] + m[3]) / 2)) != j:
                    continue
                cx = (m[0] + m[2]) / 2
                k = next((k for k in range(16) if cols[k] <= cx < cols[k + 1]), None)
                if k is None:
                    problems.append(f"p{pageno} y={round(y)}: a bullet at x={round(cx)} is under no model column")
                else:
                    fits.append(spec["bikes"][k])
            if new and not (PART_NO_RETIRED.match(new) or new in AS_PRINTED):
                problems.append(f"p{pageno} y={round(y)}: bad new part number {new!r}")
            if old and not re.match(r"^[A-Z0-9/\-]{3,12}$", old):  # an old number is only a reference to what replaced it
                problems.append(f"p{pageno} y={round(y)}: bad old part number {old!r}")
            if qty and qty != "-" and not qty.isdigit():
                problems.append(f"p{pageno} y={round(y)}: bad qty {qty!r}")
            # MOQ is RE's dealer pack data: never shown to customers (docs/07 §1), so not stored
            rows.append({"key": "", "y": y, "start": j == 0 and begins[row_no], "desc": desc, "qty": int(qty) if qty.isdigit() else None, "remarks": remarks or None,
                         "new": new or None, "old": old or None, "fits": sorted(set(fits), key=spec["bikes"].index), "page": pageno})
    if stray:
        problems.append(f"p{pageno}: {len(stray)} bullets sit outside every row")
    put_keys(rows, spans, table, problems, pageno)
    for r in rows:
        if (r["new"] or r["old"]) and not r["desc"]:
            problems.append(f"p{pageno} key {r['key']}: part number but no description")
    return rows


def uce_numbers(row, bikes):
    return row["numbers"]


def retired_numbers(row, bikes):
    """The same shape the UCE reader gives: {bike: part number}. A part printed with only an old number is not sold under it."""
    return {b: row["new"] for b in row["fits"]} if row["new"] else {}


def import_book(spec, pdf, read_table, numbers_of):
    pages = read_pages(pdf)
    problems = []
    hy = spec["header_y"]
    secs = sections(pages, spec)
    jobs = []
    for sec in secs:
        sec["drawings"], sec["assemblies"] = [], {}
        for i in sec["pages"]:
            p = pages[i]
            if p["tables"]:
                for table in p["tables"]:
                    sec["rows"] += read_table(p, table, problems, i + 1)
                continue
            callouts, assemblies = read_drawing(p["spans"], spec["width"], spec["height"], hy)
            if not (callouts or p["images"]):
                continue
            name = f"{sec['id']}-{len(sec['drawings']) + 1}.png"
            jobs.append((str(pdf), i, DRAWINGS / spec["book"] / name, hy))
            sec["drawings"].append({"file": name, "width": round(spec["width"]), "height": round(spec["height"] - hy), "callouts": callouts})
            sec["assemblies"].update(assemblies)
        if not sec["rows"]:
            print(f"p{sec['page']}: '{sec['title']}' has drawings but no table (a kit picture page: its parts are in the numbered sections), left out")
    if problems:
        return problems
    secs = [sec for sec in secs if sec["rows"]]
    jobs = [j for j in jobs if any(d["file"] == Path(j[2]).name for sec in secs for d in sec["drawings"])]
    (DRAWINGS / spec["book"]).mkdir(parents=True, exist_ok=True)
    with Pool(WORKERS) as pool:
        pool.map(render, jobs, chunksize=4)
    OUT.mkdir(parents=True, exist_ok=True)
    for bike in spec["bikes"]:
        figures, notes = [], set()
        for sec in secs:
            items = []
            for r in sec["rows"]:
                no = numbers_of(r, spec["bikes"]).get(bike)
                if not no:
                    continue
                items.append({"key": r["key"], "partNo": no, "desc": r["desc"], "qty": r["qty"], "remarks": r["remarks"]})
                if r.get("old") and r["old"] != no:
                    notes.add((r["old"], no))
            if not items:
                continue  # this bike has nothing in the section; not a problem unless no bike does
            keys = {i["key"] for i in items}
            # a drawing is shared by the section's bikes: tap points only for the parts this bike has
            drawings = [{**d, "callouts": [c for c in d["callouts"] if c["key"] in keys]} for d in sec["drawings"]]
            figures.append({"id": sec["id"], "title": sec["title"], "raw": f"{sec['group']} {sec['raw']}", "variant": None, "page": sec["page"],
                            "items": items, "drawings": drawings, "assemblies": sec["assemblies"]})
        book = {"sourceRef": spec["sourceRef"], "figures": figures,
                "notes": [{"from": a, "kind": "supersededBy", "to": b} for a, b in sorted(notes)]}
        (OUT / f"{bike}.json").write_text(json.dumps(book, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        rows = [r for f in figures for r in f["items"]]
        print(f"{bike}: {len(figures)} sections, {len(rows)} rows, {len({r['partNo'] for r in rows})} part numbers, {len(notes)} old numbers")
    print(f"{len(jobs)} drawings rendered, {len(secs)} sections")
    return []


def import_uce(pdf):
    def table(p, t, problems, pageno):
        return read_rows(p["spans"], t, UCE["header"], UCE["bikes"], problems, pageno)
    return import_book(UCE, pdf, table, uce_numbers)


def import_retired(pdf):
    def table(p, t, problems, pageno):
        return read_retired_rows(p["spans"], t, p.get("marks", []), problems, pageno)
    return import_book(RETIRED, pdf, table, retired_numbers)


READERS = {"uce": import_uce, "retired": import_retired}

if __name__ == "__main__":
    assert page_title([("01-55 Cylinder & Head Assembly", (41, 93, 300, 110), 0, 0)], None, 108)[:2] == ("01-55", "Cylinder & Head Assembly")
    assert tidy("CRANK SHAFT ASSEMBLY") == "Crank Shaft Assembly" and tidy("CARBURETOR - VM 24 & VM 28") == "Carburetor - VM 24 & VM 28"
    assert tidy("MASTER CYLNDER ASSEMBLY (P)") == "Master Cylinder Assembly (P)" and tidy("TOOL BOX LH") == "Tool Box LH"
    assert expand_members("2 to 4,g, 8 & k") == ["2", "3", "4", "g", "8", "k"]
    assert expand_members("(Qty. 2 Nos.17,18 & 40), 21, 22, 41 & 42, (Qty. 4 Nos. 16)") == ["17", "18", "40", "21", "22", "41", "42", "16"]
    assert PART_NO.match("571108/A") and PART_NO.match("859034") and not PART_NO.match("5711 08")
    assert PART_NO_RETIRED.match("500214F") and PART_NO_RETIRED.match("140118/6") and not PART_NO_RETIRED.match("5002 14F")
    problems = READERS[sys.argv[1]](sys.argv[2])
    if problems:
        print(f"NOT IMPORTED, {len(problems)} problems:\n  " + "\n  ".join(problems[:40]))
        sys.exit(1)
