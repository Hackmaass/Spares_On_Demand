"""Import Royal Enfield illustrated parts catalogues into the app's catalogue JSON.

usage: python tools/import_catalogue.py "<folder holding the PDFs>" [config-id ...]
needs: pip install pymupdf

Writes apps/web/src/server/catalog/data/<config-id>.json (part numbers, names, quantities)
and apps/web/private/diagrams/<config-id>/*.png (RE drawings: committed and deployed, see docs/decisions/003).
Stops with a list of problems instead of guessing: a wrong part number is a wrong order.
"""

import json
import re
import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "apps/web/src/server/catalog/data"
DRAWINGS = ROOT / "apps/web/private/diagrams"

# Only books with one part number per row. Thunderbird and the retired-models book put several models
# side by side in columns and need their own reader; the Hunter file is an owner's manual.
BOOKS = {
    "bullet-350-es-bs6": "Bullet 350 ES BSVI",
    "classic-350-bs3": "Classic 350 BSIII",
    "classic-350-bs6-dual-abs": "Classic 350 BSVI Dual ABS",
    "classic-350-bs6-single-abs": "Classic S-ABS BSVI",
    "classic-500-bs3": "Classic 500 BSIII",
    "continental-gt-650-bs6": "Continental GT 650 BSVI",
    "interceptor-650-bs6": "Interceptor INT 650 BSVI",
    "himalayan-bs3": "HIMALAYAN BSIII",
    "himalayan-bs6": "Himalayan BSVI",
    "meteor-350-fireball": "METEOR 350 FIREBALL",
    "meteor-350-stellar": "METEOR 350 STELLAR BLK",
    "meteor-350-supernova": "METEOR 350 SUPERNOVA",
}

HEADER_Y = 108  # page title band and its rule; everything above is not content
SKIP_TITLES = {"special-tools"}  # dealer material, not sold (docs/07 §1)
# "_ND VERSION" and "AP2LA002" are how the books print them: keep verbatim, never "clean up"
PART_NO = re.compile(r"^([A-Z]{1,3}\d{5,8}|\d{6,8}|[A-Z]{2}\d[A-Z]{2}\d{3})(/[A-Z0-9]\d?)?(_ND[ _]?VERSION)?$")
# typos several books share: kept as printed so one part stays one product; search ignores punctuation
AS_PRINTED = {"570435/A.", "140542/-"}
CALLOUT = re.compile(r"^(\d{1,3}[a-z]?|[a-z]|A\d{1,2})$")
# model names and drawing-office suffixes inside section titles; the book already says which bike it is
NOISE = re.compile(r"(?i)\b(X ES|C350|S-ABS|C5|Him(alayan)?|P2[EF]?( Model)?( 0\d)?|BS ?(VI|IV|III)|Domestic|V1|Bullet( X 350 ES)?|Classic ?(350|500)?)(?![A-Za-z0-9])")
ACRONYMS = {"Abs": "ABS", "Efi": "EFI", "Tci": "TCI", "Lh": "LH", "Rh": "RH", "Evap": "EVAP", "Assy": "Assembly", "B/E/C": "Kits"}


def spans(page):
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            for s in line["spans"]:
                text = s["text"].strip()
                if text:
                    yield text, pymupdf.Rect(s["bbox"]), bool(s["flags"] & 1)  # bit 0 = superscript


def clean_title(title):
    """'2D Lighting 02_P2_BSVI ' -> ('lighting', 'Lighting')."""
    name = re.sub(r"^\s*2D\s+", "", title).replace("_", " ")
    name = re.sub(r"(?i)royal\s*enfield\s+(?=essentials)", "", name)  # "Royal Enfield" only ever names the bike (CLAUDE.md)
    name = re.sub(r"^\s*[A-Z]{0,3}\d{5,8}\s+", "", name)  # kit pages are titled with the kit's own number
    name = NOISE.sub(" ", name)
    name = re.sub(r"(-C|\s0\d|\s350|\.)\s*$", "", name.strip())
    name = " ".join(name.split()).strip(" -&,")
    if name.isupper():
        name = name.title()
    name = " ".join(ACRONYMS.get(w, w) for w in name.split()) or "Kits"
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"), name


def is_table_page(page):
    return any(t == "Part Number" for t, _, _ in spans(page))


def read_notes(page, problems, pageno):
    """Footnotes, including chains: 'Part A may be superseded by part B (may be alternated with part C)'."""
    text = " ".join(page.get_text().split())
    notes = []
    for segment in re.split(r"(?=Part\s+\S+\s+may\s+be\b)", text):
        head = re.match(r"Part\s+(\S+)\s+may\s+be\b", segment)
        if not head:
            continue
        previous = head.group(1)
        for verb, to in re.findall(r"may\s+be\s+(superseded\s+by|alternated\s+with)\s+part\s+([A-Z0-9/]+)", segment):
            notes.append({"from": previous, "kind": "supersededBy" if verb.startswith("super") else "alternate", "to": to})
            previous = to
    if text.count("may be") != len(notes):
        problems.append(f"p{pageno}: {text.count('may be')} footnote links in text, parsed {len(notes)}")
    return notes


def read_tables(page, problems, pageno):
    """Every parts table on the page, top to bottom, as lists of rows."""
    tables = sorted((t for t in page.find_tables().tables if "Part Number" in t.extract()[0]), key=lambda t: t.bbox[1])
    found = list(spans(page))
    headers = sum(1 for t, _, _ in found if t == "Part Number")
    if headers != len(tables):
        problems.append(f"p{pageno}: {headers} table headers but {len(tables)} tables read")
    return [read_rows(table, found, problems, pageno) for table in tables]


def read_rows(table, found, problems, pageno):
    rows = []
    for row in table.rows[1:]:
        cells = []
        for cell in row.cells:
            if cell is None:
                cells.append("")
                continue
            rect = pymupdf.Rect(cell)
            inside = [(t, r, sup) for t, r, sup in found if rect.contains(pymupdf.Point((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2))]
            cells.append(" ".join(t for t, r, sup in sorted(inside, key=lambda x: (round(x[1].y0), x[1].x0)) if not sup))
        key, part_no, desc, qty, remarks = cells[:5]
        if not any(cells):
            continue
        if not CALLOUT.match(key):
            problems.append(f"p{pageno}: bad key {key!r} in row {cells}")
        part_no = part_no.strip()
        if part_no and not (PART_NO.match(part_no) or part_no in AS_PRINTED):
            problems.append(f"p{pageno} key {key}: bad part number {part_no!r}")
        if part_no and not desc:
            problems.append(f"p{pageno} key {key}: {part_no} has no description")
        if qty and not qty.isdigit():
            problems.append(f"p{pageno} key {key}: bad qty {qty!r}")
        # MOQ and UOM are RE's dealer pack data: never shown to customers (docs/07 §1), so not stored
        rows.append({"key": key, "partNo": part_no or None, "desc": " ".join(desc.split()), "qty": int(qty) if qty.isdigit() else None, "remarks": " ".join(remarks.split()) or None})
    return rows


def expand_members(spec):
    """'2 to 15' / 'a to d,l to p' / '23 & A8 37' -> list of keys."""
    spec = re.sub(r"\s*\bto\b\s*", "~", spec)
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


def read_drawing(page):
    """Callout positions, and which keys each assembly (A1...) is made of."""
    found = [(t, r) for t, r, _ in spans(page) if r.y0 > HEADER_Y]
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
    top, w, h = HEADER_Y, page.rect.width, page.rect.height - HEADER_Y
    callouts = [{"key": t, "x": round((r.x0 + r.x1) / 2 / w, 4), "y": round(((r.y0 + r.y1) / 2 - top) / h, 4)}
                for i, (t, r) in enumerate(found) if i not in used and CALLOUT.match(t)]
    return callouts, assemblies


def import_book(config_id, pdf):
    doc = pymupdf.open(pdf)
    # level 1 is the section; the entries under it name which version of that section it is (paint, seat type)
    starts = []
    for level, title, p in doc.get_toc():
        if level == 1:
            starts.append((p - 1, *clean_title(title), " ".join(title.split()), []))
        elif starts:
            starts[-1][4].append(" ".join(re.sub(r"^\s*2D\s+", "", title).split()))
    problems, figures, notes, seen, donors = [], [], [], {}, []
    drawings_dir = DRAWINGS / config_id
    drawings_dir.mkdir(parents=True, exist_ok=True)

    for n, (start, slug, title, raw, variant) in enumerate(starts):
        end = starts[n + 1][0] if n + 1 < len(starts) else doc.page_count
        if slug in SKIP_TITLES:
            continue
        seen[slug] = seen.get(slug, 0) + 1
        figure_id = slug if seen[slug] == 1 else f"{slug}-{seen[slug]}"
        figure = {"id": figure_id, "title": title, "raw": raw, "variant": " / ".join(variant) or None,
                  "page": start + 1, "items": [], "drawings": [], "assemblies": {}}
        for i in range(start, end):
            page = doc[i]
            notes += read_notes(page, problems, i + 1)
            if is_table_page(page):
                tables = read_tables(page, problems, i + 1)
                # The books' contents are not always where the tables are. On a section's first page the top table
                # belongs to the section before it when that page holds two, or when that section was drawn
                # but has no table of its own.
                first = i == start and n > 0 and figures and figures[-1]["page"] == starts[n - 1][0] + 1
                previous = figures[-1] if first else None
                if previous and (len(tables) > 1 or (not previous["items"] and previous["drawings"])):
                    previous["items"] += tables.pop(0)
                    donors.append(figure)
                    print(f"{config_id}: p{i + 1} table filed under '{previous['title']}', the section before '{title}'")
                if len(tables) > 1:
                    problems.append(f"p{i + 1}: {len(tables)} tables where one was expected")
                for rows in tables:
                    figure["items"] += rows
                continue
            if sum(1 for t, _, _ in spans(page) if PART_NO.match(t) and "/" in t) >= 3:
                problems.append(f"p{i + 1}: looks like a table without its header row")
            callouts, assemblies = read_drawing(page)
            # a drawing page carries its title in the top band; flat-image drawings have no tappable points
            titled = any(r.y0 < HEADER_Y for _, r, _ in spans(page))
            if not titled or not (callouts or page.get_images()):
                continue
            clip = pymupdf.Rect(0, HEADER_Y, page.rect.width, page.rect.height)
            name = f"{figure_id}-{len(figure['drawings']) + 1}.png"
            page.get_pixmap(dpi=130, clip=clip, colorspace=pymupdf.csGRAY).save(drawings_dir / name)
            figure["drawings"].append({"file": name, "width": round(clip.width), "height": round(clip.height), "callouts": callouts})
            figure["assemblies"].update(assemblies)
        figures.append(figure)

    # a heading whose only page turned out to be the previous section's table holds nothing of its own
    for f in [f for f in figures if f in donors and not f["items"] and not f["drawings"]]:
        figures.remove(f)
        print(f"{config_id}: heading '{f['title']}' (p{f['page']}) has no page of its own, dropped")
    # checked at the end: a section can receive its table from the next section's first page
    problems += [f"{f['title']} (p{f['page']}): no rows" for f in figures if not f["items"]]
    if problems:
        return problems
    unique = [dict(t) for t in sorted({tuple(sorted(n.items())) for n in notes})]
    OUT.mkdir(parents=True, exist_ok=True)
    book = {"sourceRef": BOOKS[config_id], "figures": figures, "notes": unique}
    (OUT / f"{config_id}.json").write_text(json.dumps(book, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    rows = [r for f in figures for r in f["items"]]
    drawings = [d for f in figures for d in f["drawings"]]
    print(f"{config_id}: {len(figures)} sections, {len(rows)} rows, {len({r['partNo'] for r in rows if r['partNo']})} part numbers, "
          f"{len(drawings)} drawings, {sum(len(d['callouts']) for d in drawings)} callouts, {len(unique)} notes, "
          f"{sum(1 for f in figures if not f['drawings'])} sections without a drawing")
    return []


def main(folder, only):
    failed = False
    for config_id, name in BOOKS.items():
        if only and config_id not in only:
            continue
        problems = import_book(config_id, Path(folder) / f"{name}.pdf")
        if problems:
            failed = True
            print(f"{config_id}: NOT IMPORTED, {len(problems)} problems:\n  " + "\n  ".join(problems[:15]))
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    assert CALLOUT.match("9a") and CALLOUT.match("A12") and not CALLOUT.match("2D")
    assert expand_members("2 to 4,g, 8 & k") == ["2", "3", "4", "g", "8", "k"]
    assert PART_NO.match("570130_NDVERSION") and PART_NO.match("570016_ND_VERSION")
    assert PART_NO.match("575139/F") and PART_NO.match("594551") and not PART_NO.match("594551 5")
    assert clean_title("2D Lighting 02_P2_BSVI ") == ("lighting", "Lighting")
    assert clean_title("Air Filter Box Assembly Classic 350 BSIII")[1] == "Air Filter Box Assembly"
    main(sys.argv[1], set(sys.argv[2:]))
