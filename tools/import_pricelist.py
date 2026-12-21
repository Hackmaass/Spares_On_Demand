"""Imports the distributor's MRP price list (PRICELIST.xlsx) into apps/web/src/server/offers/pricelist-data.json.

    python tools/import_pricelist.py "C:/path/PRICELIST.xlsx" [--review review.csv] [--date YYYY-MM-DD]

Standard library only. A price is published for a catalogue part ONLY when all of these hold (docs/decisions/014-price-list.md):
  1. the part number matches exactly, suffix and all (column D of the sheet). A different revision (586177/A for 586177/B) is never used;
  2. the sheet's own columns agree (D equals the base number in B plus "/" plus the suffix in C);
  3. the sheet's description and the catalogue's name agree (character similarity >= 0.40);
  4. neither says left where the other says right (LH/RH);
  5. the sizes written in the two names are not different numbers (M6 x 45 against M6 x 20).
Everything else is left unpriced ("Ask for price") and listed in the review CSV with the reason, so a person can look. A part number the owner has checked
by hand goes in tools/pricelist_approved.txt (one per line): it skips rules 3-5 but never rule 1 or 2.
"""
import argparse
import csv
import datetime
import glob
import json
import re
import sys
import zipfile
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "apps" / "web"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}
MIN_SIMILARITY = 0.40


def _xml(z, name):
    """A spreadsheet is zipped XML. A real one never declares entities or a DTD, so refuse any that does (entity-expansion attacks), rather than add a dependency."""
    raw = z.read(name)
    if b"<!DOCTYPE" in raw or b"<!ENTITY" in raw:
        sys.exit(f"{name} contains a DTD or entity declaration, which a real .xlsx never has. Nothing read.")
    return ET.fromstring(raw)


def read_sheet(path):
    """First worksheet as a list of {column letter: value}. Numbers that are whole come back as int, text as str."""
    with zipfile.ZipFile(path) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in _xml(z, "xl/sharedStrings.xml").findall("m:si", NS):
                shared.append("".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])))
        wb = _xml(z, "xl/workbook.xml")
        rid = wb.find("m:sheets", NS)[0].get("{%s}id" % NS["r"])
        rels = _xml(z, "xl/_rels/workbook.xml.rels")
        target = next(r.get("Target") for r in rels if r.get("Id") == rid)
        sheet = _xml(z, "xl/" + target.lstrip("/").removeprefix("xl/"))
    rows = []
    for row in sheet.find("m:sheetData", NS):
        cells = {}
        for c in row:
            col = re.match(r"[A-Z]+", c.get("r")).group()
            t = c.get("t")
            v = c.find("m:v", NS)
            if t == "inlineStr":
                val = "".join(x.text or "" for x in c.iter("{%s}t" % NS["m"]))
            elif v is None or v.text is None:
                continue
            elif t == "s":
                val = shared[int(v.text)]
            elif t in ("str", "e"):
                val = v.text
            elif t == "b":
                val = bool(int(v.text))
            else:
                f = float(v.text)
                val = int(f) if f == int(f) else f
            cells[col] = val
        rows.append(cells)
    return rows


def catalogue():
    """part number -> set of names, over every parts book."""
    names = defaultdict(set)
    for f in glob.glob(str(WEB / "src/server/catalog/data/*.json")):
        for fig in json.load(open(f, encoding="utf-8"))["figures"]:
            for it in fig["items"]:
                if it.get("partNo"):
                    names[it["partNo"]].add(it.get("desc") or "")
    return names


def _norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def _grams(s, n=3):
    return {s[i : i + n] for i in range(max(1, len(s) - n + 1))}


def similarity(a, b):
    a, b = _norm(a), _norm(b)
    if not a or not b:
        return 0.0
    if a in b or b in a:
        return 1.0
    ga, gb = _grams(a), _grams(b)
    return len(ga & gb) / min(len(ga), len(gb))


def sides(s):
    s = re.sub(r"\b([lr])\s*[/.]\s*h\b", r"\1h", s.lower())
    return {"L" if (m[0] == "lh" or m[1] == "left") else "R" for m in re.findall(r"\b(?:f|r)?(lh|rh)\b|\b(left|right)\b", s)}


def sizes(s):
    return {n for n in re.findall(r"\d+(?:\.\d+)?", s) if len(n) >= 2 or "." in n}


def judge(cat_names, list_name):
    """None when the names agree, else the reason they do not. A conflict has to hold for every name the books use."""
    best = max(similarity(n, list_name) for n in cat_names)
    if all(sides(n) and sides(list_name) and sides(n) != sides(list_name) for n in cat_names):
        return "Left and right disagree (the catalogue and the price list name opposite sides)"
    if all(sizes(n) and sizes(list_name) and not (sizes(n) & sizes(list_name)) for n in cat_names):
        return "Sizes disagree (the numbers in the two names differ)"
    if best < MIN_SIMILARITY:
        return f"Names do not match (similarity {best:.2f}; the price list names a different part?)"
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("xlsx")
    ap.add_argument("--review")
    ap.add_argument("--date", default=datetime.date.today().isoformat())
    args = ap.parse_args()

    rows = read_sheet(args.xlsx)
    head = rows[0]
    if (head.get("A"), head.get("D"), head.get("E"), head.get("F")) != ("Sr no", "Part", "Description", "MRP"):
        sys.exit(f"Unexpected columns {head}: expected A=Sr no, D=Part, E=Description, F=MRP. Nothing written.")
    data = rows[1:]

    listed = defaultdict(list)  # full part number -> sheet rows
    for r in data:
        listed[str(r.get("D", "")).strip()].append(r)
    bases = defaultdict(set)
    for number in listed:
        bases[number.split("/")[0].upper()].add(number)

    cat = catalogue()
    approved = set()
    ap_file = ROOT / "tools" / "pricelist_approved.txt"
    if ap_file.exists():
        approved = {l.split("#")[0].strip() for l in ap_file.read_text(encoding="utf-8").splitlines() if l.split("#")[0].strip()}

    prices, review = {}, []
    for part_no in sorted(cat):
        names = sorted(cat[part_no])
        row_list = listed.get(part_no)
        if not row_list:
            near = sorted(bases.get(part_no.split("/")[0].upper(), ()))
            reason = "The price list has this number only under another suffix (a different revision, not used): " + ", ".join(near) if near else "Not in the price list"
            review.append((part_no, reason, names[0], "", "", ", ".join(f"{n} = {listed[n][0].get('F')}" for n in near)))
            continue
        if len({r.get("F") for r in row_list}) > 1:
            review.append((part_no, "The price list gives this number two different prices", names[0], row_list[0].get("E", ""), "", ""))
            continue
        r = row_list[0]
        base, suffix = r.get("B"), r.get("C")
        expected = f"{base}/{suffix}" if suffix not in (None, "") else str(base)
        mrp = r.get("F")
        reason = None
        if str(r.get("D")).strip() != expected:
            reason = f"The sheet's own columns disagree (D says {r.get('D')}, B and C say {expected})"
        elif not isinstance(mrp, int) or mrp <= 0:
            reason = f"MRP is not a whole number of rupees ({mrp!r})"
        elif part_no not in approved:
            reason = judge(names, str(r.get("E", "")))
        if reason:
            review.append((part_no, reason, names[0], r.get("E", ""), mrp if isinstance(mrp, int) else "", ""))
        else:
            prices[part_no] = mrp * 100

    out = {"importedOn": args.date, "source": f"PRICELIST.xlsx, {len(data)} rows, MRP incl. GST", "prices": dict(sorted(prices.items()))}
    target = WEB / "src/server/offers/pricelist-data.json"
    with open(target, "w", encoding="utf-8", newline="\n") as f:
        f.write('{\n  "importedOn": %s,\n  "source": %s,\n  "prices": {\n' % (json.dumps(out["importedOn"]), json.dumps(out["source"])))
        f.write(",\n".join(f"    {json.dumps(k)}: {v}" for k, v in out["prices"].items()))
        f.write("\n  }\n}\n")

    review_path = Path(args.review) if args.review else Path(args.xlsx).with_name(Path(args.xlsx).stem + "-review.csv")
    with open(review_path, "w", encoding="utf-8-sig", newline="") as f:  # BOM so Excel reads it as UTF-8
        w = csv.writer(f)
        w.writerow(["Part number (catalogue)", "Why it has no price", "Catalogue name", "Price list description", "Price list MRP (Rs)", "Other revisions in the price list"])
        w.writerows(review)

    why = defaultdict(int)
    for r in review:
        why[r[1].split(" (")[0].split(":")[0]] += 1
    print(f"catalogue part numbers: {len(cat)}")
    print(f"priced: {len(prices)} -> {target.relative_to(ROOT)}")
    print(f"left for review: {len(review)} -> {review_path}")
    for k, v in sorted(why.items(), key=lambda kv: -kv[1]):
        print(f"   {v:5}  {k}")


if __name__ == "__main__":
    main()
