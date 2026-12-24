"""Read the CRANK1 catalogues into products: one part number = one product, with every bike its fitment pages list.

usage: python tools/import_crank1.py "<folder holding the CRANK1 PDFs>" [--rows]
needs: pip install pymupdf

Writes apps/web/src/server/accessories/crank1.json. --rows prints every row read, to compare with the rendered pages.
Prices are printed in the catalogues; they are only used here to catch misreads and are never written (decision 012).

The text order inside these PDFs is scrambled, so everything is placed by its position on the page:
  - brake pads: each bike is a band around its FRONT / REAR labels; the make is the sideways text on the page edge
  - chain, seal and oil filter tables: words are joined into phrases, a phrase belongs to the column whose heading it is
    centred under, and to the row whose price it is level with
The batteries and the charger are pictures with no text: they are typed in accessories/crank1.ts instead.
"""

import json
import re
import sys
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pymupdf

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "apps/web/src/server/accessories/crank1.json"

PADS = {
    "carbon-pads": ("CRANK1 CARBON BRAKE PAD PDF.pdf", r"CFB\d{1,3}(?:/\d{1,3})?|CB291"),  # CB291: a typo for CFB291 on page 27
    "ceramic-pads": ("CRANK1 CERAMIC BRAKE PADS PDF.pdf", r"CRM\d{3,4}(?:/\d)?"),
    "sintered-pads": ("CRANK1 SINTERED BRAKE PAD PDF.pdf", r"CB\d{1,3}(?:/\d{1,3})?(?!\w)"),
}
TABLES = {
    "chain": "CRANK1 CHAIN & SPROCKET SET PDF.pdf",
    "seal": "CRANK1 FORK OIL & DUST SEAL PDF.pdf",
    "oil-filter": "CRANK1 OIL FILTER PDF.pdf",
}
PRICE = re.compile(r"^[\d,]+/-$")

cx = lambda w: (w[0] + w[2]) / 2
cy = lambda w: (w[1] + w[3]) / 2


def lines_text(words):
    """Words in reading order: top line first, then left to right."""
    out, line = [], []
    for w in sorted(words, key=cy):
        if line and cy(w) - cy(line[0]) > 6:
            out += sorted(line)
            line = []
        line.append(w)
    return " ".join(w[4] for w in out + sorted(line))


def phrases(words):
    """Words on one line with a normal gap between them are one phrase."""
    out = []
    for w in sorted(words, key=lambda w: (round(cy(w)), w[0])):
        p = out[-1] if out else None
        if p and abs(cy(p) - cy(w)) < 3 and -2 < w[0] - p[2] < 7:
            out[-1] = (p[0], min(p[1], w[1]), w[2], max(p[3], w[3]), p[4] + " " + w[4])
        else:
            out.append(tuple(w[:5]))
    return out


def read_pads(args):
    folder, kind, first, step = args
    file, code = PADS[kind]
    doc = pymupdf.open(Path(folder) / file)
    rows, warn = [], []
    for n in range(first, len(doc), step):
        page, where = doc[n], f"{kind} p{n + 1}"
        every = [w for w in page.get_text("words") if w[4].strip("\u200c")]
        words = [w for w in every if 30 < cx(w) < page.rect.width - 30]
        marks = [w for w in words if (w[4].startswith("FRONT") or w[4] == "REAR") and cx(w) > 190]
        ys = []
        for w in sorted(marks, key=cy):
            if not ys or cy(w) - ys[-1] > 20:
                ys.append(cy(w))
        if not ys:
            continue
        # the make is the sideways text on the page edge; a page with several makes has one strip beside each make's bikes
        side = [(ln["bbox"], "".join(s["text"] for s in ln["spans"]).strip())
                for b in page.get_text("dict")["blocks"] if b["type"] == 0 for ln in b["lines"] if abs(ln["dir"][0]) < 0.1]
        side = [x for x in side if x[1]]
        away = lambda box, y: max(box[1] - y, y - box[3], 0)
        if not side:
            warn.append(f"{where}: no make on the page edge")
            continue
        placed = set()
        for y in ys:
            make = min(side, key=lambda x: away(x[0], y))[1]
            up = phrases([w for w in words if y - 50 < cy(w) < y - 9 and 180 < cx(w) < 397])  # a phrase, so the X of "TRK 502 X" stays with its name
            down = [w for w in words if y + 9 < cy(w) < y + 42 and 175 < cx(w) < 395]
            two = any(w[4].startswith("SET") and abs(cy(w) - y) < 8 for w in words)
            year = lines_text([w for w in up if cx(w) >= 288])
            row = {"page": n + 1, "make": make, "model": lines_text([w for w in up if cx(w) < 288]), "year": year}
            got = []
            here = {w[4][:4] for w in marks if abs(cy(w) - y) < 8}
            if here == {"FRON"}:  # one wide cell: the pads for this end only
                cells = (("front", down), ("rear", []))
            elif here == {"REAR"}:
                cells = (("front", []), ("rear", down))
            else:
                cells = (("front", [w for w in down if cx(w) < 282]), ("rear", [w for w in down if cx(w) >= 282]))
            for at, cell in cells:
                text = lines_text(cell)
                row[at] = [c.replace("CB291", "CFB291") if kind == "carbon-pads" else c for c in re.findall(code, text)]
                row[at + "Text"] = text
                got += row[at]
                if not row[at] and text.strip(" -"):
                    warn.append(f"{where} {row['model']}: {at} reads {text!r}")
            row["two"] = two
            # the same part numbers are printed again above the pack shots: they must agree
            labels = {w[4] for w in words if cx(w) < 185 and y - 62 < cy(w) < y - 20 and re.fullmatch(code, w[4])}
            if labels != set(got):
                warn.append(f"{where} {row['model']}: pack shots {sorted(labels)}, row {sorted(set(got))}")
            if not row["model"] or not got:
                warn.append(f"{where}: incomplete row {row}")
            placed |= set(got) | labels
            rows.append(row)
        loose = {c.replace("CB291", "CFB291") if kind == "carbon-pads" else c
                 for w in words if cx(w) < 397 and not any(y - 50 < cy(w) < y - 9 and cx(w) > 180 for y in ys) for c in re.findall(rf"^(?:{code})", w[4])} - placed
        if loose:
            warn.append(f"{where}: part numbers in no row: {sorted(loose)}")
    return kind, rows, warn


def read_table(args):
    folder, kind = args
    doc = pymupdf.open(Path(folder) / TABLES[kind])
    rows, warn = [], []
    for n, page in enumerate(doc):
        words = [w for w in page.get_text("words")]
        heads = [w for w in words if w[4] == "YEAR"] or [w for w in words if w[4] == "BRASS"]
        if n < 4 or not heads:
            continue
        ends = [cy(h) - 40 for h in heads[1:]] + [page.rect.height * 0.92]
        heads.sort(key=cy)
        for h, end in zip(heads, sorted(ends)):
            near = [p for p in phrases([w for w in words if abs(cy(w) - cy(h)) < 30])]
            cols = [(cx(p), p[4]) for p in near if p[4] in ("BRAND", "MODEL", "YEAR")]
            # "PART NO." and "PRICE" in heading order; the wrapped "PART / NO." of page 10 is one heading
            cols += [(cx(p), "PART") for p in near if p[4].startswith("PART")]
            cols += [(cx(p), "PRICE") for p in near if p[4] in ("PRICE", "SET PRICE")]
            cols.sort()
            top = max(cy(p) for p in near if p[4].startswith("PART") or p[4] in ("PRICE", "SET PRICE")) + 8
            body = phrases([w for w in words if top < cy(w) < end])
            body = [p for p in body if not p[4].startswith(("IMPOR", "NOTE", "specifications"))]
            col = lambda p: min(range(len(cols)), key=lambda i: abs(cols[i][0] - cx(p)))
            price = next(i for i, c in enumerate(cols) if c[1] == "PRICE")
            anchors = [cy(p) for p in body if col(p) == price and (PRICE.match(p[4]) or p[4] == "-")]
            cells = defaultdict(list)
            for p in body:
                if not anchors:
                    break
                a = min(anchors, key=lambda y: abs(y - cy(p)))
                if abs(a - cy(p)) < 26:
                    cells[a].append((col(p), p))
            for a in sorted(cells):
                r = [" ".join(p[4] for _, p in sorted((c for c in cells[a] if c[0] == i), key=lambda c: cy(c[1]))) for i in range(len(cols))]
                rows.append({"page": n + 1, "cells": r})
                for i, c in enumerate(cols):
                    if c[1] == "PRICE" and r[i] not in ("-", "") and not PRICE.match(r[i]):
                        warn.append(f"{kind} p{n + 1}: price cell {r}")
                    if not r[i]:
                        warn.append(f"{kind} p{n + 1}: empty cell in {r}")
    return kind, rows, warn


MAKES = {"HARLEY DAVIDSON": "Harley-Davidson", "HARLEY": "Harley-Davidson", "UV": "Ultraviolette", "MV AGUSTA": "MV Agusta", "GASGAS": "GasGas"}
UPPER = {"BMW", "KTM", "TVS"}
# words of a model name that stay in capitals; any other word of three letters or more is capitalised
CAPS = set("GT GS GSA GTL RR RS XR SP ABS LC CVO XL RC RT RTR RTX ADV XC XCX XRX XE DVT NS AS EVO TRX TNT TRK NX NC XSR FZ FZS CBR CBZ CBF YBR XMR SX XT DE XDIAVEL VMAX SX-F EXC-F".split())
# the same bike spelt two ways, and the catalogues' own typing slips
ALIAS = [
    (r"^((?:BS\d ?\+? ?)+|Twin Disc|ABS|NON ABS|CAFE|M-SPORT|HP4|UG19) (.+)$", r"\2 \1"),
    (r"^GEN ?3 (250 DUKE)$|^(250 DUKE) GEN ?3$", "250 Duke Gen 3"), (r"^(675R?|675 R) DAYTONA$", r"Daytona \1"),
    (r"^(1000|650|650 XT|800 ?DE) V-STROM$", r"V-Strom \1"), (r"V-STORM", "V-Strom"), (r"V-Strom 800 DE", "V-Strom 800DE"),
    (r"^(SCRAMBLER )?400 ?X( SCRAMBLER)?$", "Scrambler 400X"), (r"CHEIF", "Chief"), (r"CAFÉ", "Cafe"), (r" / ", "/"), (r"^MT 0", "MT-0"),
    (r"^(CBR?) (\d)", r"\1\2"), (r"^(CBR1000) RR", r"\1RR"), (r"^IMPERIAL 400", "Imperiale 400"), (r"675 R$", "675R"),
    (r"V4S$", "V4 S"), (r"1200S$", "1200 S"), (r"502 X$", "502X"), (r"NINE ?T", "nineT"), (r"NON ABS", "non-ABS"), (r"^F850", "F 850"), (r"DR-Z ?400", "DR-Z400"),
]


def nice_make(m):
    m = m.upper().strip()
    return MAKES.get(m) or (m if m in UPPER else m.title())


def nice_model(m, known):
    """The tables print names in normal case ("Scrambler 800 Icon Dark"); the brake pad pages only in capitals."""
    m = re.sub(r"\s+", " ", m).strip()
    for a, b in ALIAS:
        m = re.sub(a, b, m, flags=re.I)
    hit = known.get(re.sub(r"\W", "", m).upper())
    if hit:
        return hit
    return " ".join(w if w != w.upper() or w in CAPS or re.search(r"\d", w) or len(w) < 3 else w.title() for w in m.split(" "))


def nice_years(y):
    y = re.sub(r" ?\b(DUCATI)\b", "", y)  # a badge laid over the years on one page
    y = re.sub(r"[OÒ]n?wards", "onwards", y, flags=re.I)
    y = re.sub(r"\s*-\s*", "-", y).strip("- ")
    if not re.search(r"\d", y):  # "ROYAL E.", "TRIUMPH": the badge names the make because the year is not given
        return ""
    y = re.sub(r"(\d{4}) (\d{4})", r"\1, \2", y)
    if not re.fullmatch(r"(up to )?\d{4}(-\d{4}| onwards)?(, \d{4}-\d{4})?", re.sub(r"^UPTO", "up to", y, flags=re.I)):
        print("CHECK year", y)
    return re.sub(r"^UPTO", "up to", y, flags=re.I)


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def build(rows):
    """Rows -> products. A fit is [make, model, years, note]; the note says which wheel, how many sets or how many links."""
    known = {}
    for name in [r["cells"][1] for k in ("oil-filter", "seal", "chain") for r in rows[k] if len(r["cells"]) in (5, 8, 10)]:
        if name != name.upper():
            name = nice_model(name, {})
            known[re.sub(r"\W", "", name).upper()] = name
    items = {}  # id -> {type, code, fits: {(make, model, years): [notes]}}

    def add(kind, code, bike, note=""):
        i = items.setdefault(f"{kind}-{slug(code)}", {"type": kind, "codes": defaultdict(int), "fits": defaultdict(list)})
        i["codes"][code] += 1
        if bike and note not in i["fits"][bike]:
            i["fits"][bike].append(note)
        return i

    def bike(make, model, years):
        make, model = nice_make(make), nice_model(model, known)
        if model.lower().startswith("mahindra "):  # listed on the Bajaj page
            make, model = "Mahindra", model[9:].title()
        return make, model, nice_years(years)

    for kind in PADS:
        for r in rows[kind]:
            b = bike(r["make"], r["model"], r["year"])
            for end in ("front", "rear"):
                for code in r[end]:
                    mate = [c for c in r[end] if c != code]
                    sets = f", with {mate[0]}" if mate else ", 2 sets" if end == "front" and r["two"] else ""
                    add(kind, code, b, end.title() + sets)
    for r in rows["oil-filter"]:
        make, model, years, code, _ = r["cells"]
        add("oil-filter", re.sub(r"CPO\s*", "CPO ", code), bike(make, model, years))
    for r in rows["seal"]:
        make, model, years, fork, _, dust, *_ = r["cells"]
        for kind, code in (("fork-seal", fork), ("dust-seal", dust)):
            code = re.sub(r"\s+", "", code)
            if re.fullmatch(r"CP[FD]\d+(-\d+)*", code):
                add(kind, f"{code[:3]} {code[3:]}", bike(make, model, years))
            elif code != "-":
                print("CHECK", kind, r)
    for r in rows["chain"]:
        cells = r["cells"] if len(r["cells"]) == 10 else ["", "", "", *r["cells"]]
        make, model, years, chain, _, front, _, rear, *_ = cells
        b = bike(make, model, years) if make else None
        m = re.fullmatch(r"(\d{3}) Pitch x (\d+) Links", chain)
        if m:
            i = add("chain", m[1], b, f"{m[2]} links")
            i.setdefault("links", set()).add(int(m[2]))
        elif chain != "-":
            print("CHECK chain", r)
        for kind, code in (("front-sprocket", front), ("rear-sprocket", rear)):
            # "CPR 746- 46 T", "CPR 746.46 T": the last number is the tooth count
            m = re.fullmatch(r"(CP[FR]) ([\d.\- ]+?)([.\-]) ?(\d\d) ?T", code)
            if m:
                i = add(kind, f"{m[1]} {m[2].replace(' ', '')}{m[3]}{m[4]}T", b)
                i["teeth"] = int(m[4])
            elif code != "-":
                print("CHECK", kind, r)
    out = []
    for key, i in items.items():
        code = max(i["codes"], key=i["codes"].get)
        p = {"id": f"crank1-{key}", "type": i["type"], "code": code}
        if "teeth" in i:
            p["teeth"] = i["teeth"]
        if "links" in i:
            p["links"] = sorted(i["links"])
        p["fits"] = sorted([*b, " or ".join(sorted(n for n in notes if n))] for b, notes in i["fits"].items())
        out.append(p)
    return sorted(out, key=lambda p: (p["type"], p["code"]))


def main():
    folder = sys.argv[1]
    jobs = [(folder, k, i, 4) for k in PADS for i in range(4)]
    with ProcessPoolExecutor(8) as pool:
        pads, tables = pool.map(read_pads, jobs), pool.map(read_table, [(folder, k) for k in TABLES])
        done = [*pads, *tables]
    rows = defaultdict(list)
    for kind, r, warn in done:
        rows[kind] += r
        for w in warn:
            print("CHECK", w)
    for kind, rs in rows.items():
        rs.sort(key=lambda r: r["page"])
        print(kind, len(rs), "rows")
        if "--rows" in sys.argv:
            for r in rs:
                print("  ", r["page"], " | ".join(r["cells"]) if "cells" in r else
                      f'{r["make"]} | {r["model"]} | {r["year"]} | {"2 sets " if r["two"] else ""}{r["frontText"]} | {r["rearText"]}')
    prices = defaultdict(set)
    for kind in PADS:
        for r in rows[kind]:
            for end in ("front", "rear"):
                hit = re.search(r"([\d,]+)/-", r[end + "Text"])
                if hit and len(r[end]) == 1:
                    n = int(hit[1].replace(",", ""))
                    prices[r[end][0]].add(n // 2 if n >= 4800 and r["two"] and end == "front" else n)
    for code, seen in prices.items():
        if len(seen) > 1:
            print("CHECK one part, two prices (a misread, or a slip in the catalogue):", code, sorted(seen))
    out = build(rows)
    OUT.write_text("[\n" + ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in out) + "\n]\n", encoding="utf-8", newline="\n")
    print(len(out), "products,", sum(len(p["fits"]) for p in out), "fits ->", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
