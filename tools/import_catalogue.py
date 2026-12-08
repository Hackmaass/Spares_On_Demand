"""Import an RE illustrated parts catalogue PDF into the app's catalogue JSON.

usage: python tools/import_catalogue.py "<catalogue.pdf>"
needs: pip install pymupdf

Writes apps/web/src/server/catalog/data/gt650.json (part numbers, names, quantities)
and apps/web/private/diagrams/*.png (RE drawings: local only, git-ignored, never deployed).
Stops with a list of problems instead of guessing: a wrong part number is a wrong order.
"""

import json
import re
import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "apps/web/src/server/catalog/data/gt650.json"
DRAWINGS = ROOT / "apps/web/private/diagrams"

HEADER_Y = 108  # page title band and its rule; everything above is not content
SKIP_FIGURES = {"special-tools"}  # dealer material, not sold (docs/07 §1)
# "_ND VERSION" and "AP2LA002" are how the book prints them: keep verbatim, never "clean up"
PART_NO = re.compile(r"^([A-Z]{1,3}\d{5,8}|\d{6,8}|[A-Z]{2}\d[A-Z]{2}\d{3})(/[A-Z0-9]\d?)?(_ND VERSION)?$")
CALLOUT = re.compile(r"^(\d{1,3}|[a-z]|A\d{1,2})$")
NOTE = re.compile(r"Part\s+(\S+)\s+may\s+be\s+(superseded\s+by|alternated\s+with)\s+part\s+([A-Z0-9/]+)")
CHAINED = re.compile(r"part\s+([A-Z0-9/]+)\s+\(may\s+be\s+(superseded\s+by|alternated\s+with)\s+part\s+([A-Z0-9/]+)\)")


def spans(page):
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            for s in line["spans"]:
                text = s["text"].strip()
                if text:
                    yield text, pymupdf.Rect(s["bbox"]), bool(s["flags"] & 1)  # bit 0 = superscript


def slugify(title):
    name = re.sub(r"^2D\s+", "", title.strip())
    name = re.sub(r"_P2E?(_Model)?_BSVI.*$", "", name)
    name = re.sub(r"\s+0\d$", "", name).strip()
    name = name.title() if name.isupper() and len(name) > 3 else name
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-"), name


def is_table_page(page):
    return any(t == "Part Number" for t, _, _ in spans(page))


def read_table(page, problems, pageno):
    table = page.find_tables().tables[0]
    rows = []
    found = list(spans(page))
    for row in table.rows[1:]:
        cells = []
        for cell in row.cells:
            rect = pymupdf.Rect(cell)
            inside = [(t, r, sup) for t, r, sup in found if rect.contains(pymupdf.Point((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2))]
            cells.append(" ".join(t for t, r, sup in sorted(inside, key=lambda x: (round(x[1].y0), x[1].x0)) if not sup))
        key, part_no, desc, qty, remarks = cells[:5]
        if not any(cells):
            continue
        if not CALLOUT.match(key):
            problems.append(f"p{pageno}: bad key {key!r} in row {cells}")
        part_no = part_no.strip()
        if part_no and not PART_NO.match(part_no):
            problems.append(f"p{pageno} key {key}: bad part number {part_no!r}")
        if part_no and not desc:
            problems.append(f"p{pageno} key {key}: {part_no} has no description")
        if qty and not qty.isdigit():
            problems.append(f"p{pageno} key {key}: bad qty {qty!r}")
        # MOQ and UOM are RE's dealer pack data: never shown to customers (docs/07 §1), so not stored
        rows.append({"key": key, "partNo": part_no or None, "desc": " ".join(desc.split()), "qty": int(qty) if qty.isdigit() else None, "remarks": remarks or None})
    below = " ".join(page.get_text(clip=pymupdf.Rect(0, table.bbox[3], page.rect.x1, page.rect.y1)).split())
    notes = [{"from": a, "kind": "supersededBy" if kind.startswith("super") else "alternate", "to": b}
             for a, kind, b in NOTE.findall(below) + CHAINED.findall(below)]
    if below.count("may be") != len(notes):
        problems.append(f"p{pageno}: {below.count('may be')} footnotes in text, parsed {len(notes)}")
    return rows, notes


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


def main(pdf):
    doc = pymupdf.open(pdf)
    starts = [(p - 1, *slugify(title)) for level, title, p in doc.get_toc() if level == 1]
    problems, figures, notes = [], [], []
    DRAWINGS.mkdir(parents=True, exist_ok=True)

    for n, (start, slug, title) in enumerate(starts):
        end = starts[n + 1][0] if n + 1 < len(starts) else doc.page_count
        if slug in SKIP_FIGURES:
            continue
        figure = {"id": slug, "title": title, "page": start + 1, "items": [], "drawings": [], "assemblies": {}}
        for i in range(start, end):
            page = doc[i]
            if is_table_page(page):
                rows, found_notes = read_table(page, problems, i + 1)
                figure["items"] += rows
                notes += found_notes
            else:
                callouts, assemblies = read_drawing(page)
                # two figures are flat images with the key numbers baked in: kept, with no tappable points
                if "BSVI" not in page.get_text() or not (callouts or page.get_images()):
                    continue
                clip = pymupdf.Rect(0, HEADER_Y, page.rect.width, page.rect.height)
                name = f"{slug}-{len(figure['drawings']) + 1}.png"
                page.get_pixmap(dpi=150, clip=clip).save(DRAWINGS / name)
                figure["drawings"].append({"file": name, "width": round(clip.width), "height": round(clip.height), "callouts": callouts})
                figure["assemblies"].update(assemblies)
        if not figure["items"]:
            problems.append(f"{title}: no rows")
        numbers = [int(r["key"]) for r in figure["items"] if r["key"].isdigit()]
        if numbers != sorted(numbers):
            problems.append(f"{title}: key numbers out of order {numbers}")
        missing = sorted(set(range(1, max(numbers, default=0) + 1)) - set(numbers))
        if missing:
            print(f"note: {title}: book skips keys {missing}")
        figures.append(figure)

    if problems:
        sys.exit("IMPORT STOPPED:\n" + "\n".join(problems))
    unique = [dict(t) for t in sorted({tuple(sorted(n.items())) for n in notes})]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    book = {"model": "Continental GT 650", "emission": "BS6", "sourceRef": Path(pdf).stem, "figures": figures, "notes": unique}
    OUT.write_text(json.dumps(book, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    rows = [r for f in figures for r in f["items"]]
    print(f"{len(figures)} figures, {len(rows)} rows, {len({r['partNo'] for r in rows if r['partNo']})} part numbers, "
          f"{sum(len(f['drawings']) for f in figures)} drawings, {len(unique)} supersession/alternate notes")


if __name__ == "__main__":
    assert expand_members("2 to 4,g, 8 & k") == ["2", "3", "4", "g", "8", "k"]
    assert PART_NO.match("575139/F") and PART_NO.match("594551") and not PART_NO.match("594551 5")
    main(sys.argv[1])
