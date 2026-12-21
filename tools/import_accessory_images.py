"""Cut out the performance-accessory product pictures from the brands' catalogue PDFs.

usage: python tools/import_accessory_images.py "<folder holding the five PDFs>" [--sheet <contact-sheet-dir>]
needs: pip install pymupdf   (nothing else: the cut-out is done here, in plain Python)

Writes apps/web/public/accessories/<product id>.png (transparent background, longest side 900 px at most,
never enlarged) and apps/web/src/server/accessories/images.json (id -> file, width, height).

How a picture is cut out
  1. take the picture the catalogue pairs with the product (PICKS below: a human matched each one against the
     rendered page, because captions in these files do not line up with image order)
  2. apply the PDF's own transparency mask where it has one, and convert CMYK to RGB
  3. flood-fill from the edges through transparent or near-white pixels: that is the background. Only pixels
     connected to the edge go, so white inside the product (a chrome highlight, a hole) stays
  4. soften the 1 px fringe, crop to what is left, scale down if large

Only studio shots on a plain background are cut out. Products the catalogues show only mounted on a bike, or as
a poster, get no picture (see SKIPPED): a cut-out from a busy photo would be a guess.
"""

import json
import sys
from collections import deque
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "apps/web/public/accessories"
OUT_JSON = ROOT / "apps/web/src/server/accessories/images.json"
MAX_SIDE = 900
WHITE = 244  # a pixel is background when every channel is at least this and it touches the background

FOUR_FOLD = "Four Fold _ June _ 2026.pdf"  # Red Rooster
RLZ = "RLZ Carbon Catalog - December 2025.pdf"
PRO_SPEC = "Catalogue.pdf"
MOTOTREDZ = "MOTOTREDZ PRODUCT CATALOGUE.pdf"

# product id -> (pdf, page number from 1, image xref, options)
# Red Rooster shows black, matte and polish of each exhaust: the black one is used when there is one (it cuts out
# cleanest); otherwise matte, then polish. options: crop=(x0,y0,x1,y1) as fractions of the picture; render=True
# draws the page region instead of reading the raw image (when the page crops or masks it, and nothing is printed over
# it); dark=N keeps only pixels darker than N (a light watermark behind a black part)
PICKS = {
    "red-rooster-atlas": (FOUR_FOLD, 1, 27, {}),
    "red-rooster-atlas-pro": (FOUR_FOLD, 1, 33, {}),
    "red-rooster-orion": (FOUR_FOLD, 1, 40, {}),
    "red-rooster-header-pipe-himalayan-scram-411": (FOUR_FOLD, 1, 48, {}),  # matte
    "red-rooster-header-pipe-650": (FOUR_FOLD, 1, 54, {}),  # polish, the only finish
    "red-rooster-stellar-header-pipe": (FOUR_FOLD, 1, 57, {}),
    "red-rooster-super-meteor-header-pipe": (FOUR_FOLD, 1, 56, {}),  # polish, the only finish
    "red-rooster-vertex-pro": (FOUR_FOLD, 2, 110, {}),
    "red-rooster-stellar-pro": (FOUR_FOLD, 2, 111, {}),
    "red-rooster-stellar-x": (FOUR_FOLD, 2, 185, {}),
    "red-rooster-stellar": (FOUR_FOLD, 2, 136, {}),
    "red-rooster-rumbler-ace": (FOUR_FOLD, 2, 113, {}),
    "red-rooster-astral-pro": (FOUR_FOLD, 2, 128, {}),
    "red-rooster-astral": (FOUR_FOLD, 2, 132, {}),
    "red-rooster-rumbler-max": (FOUR_FOLD, 2, 119, {}),
    "red-rooster-polestar": (FOUR_FOLD, 2, 144, {}),
    "red-rooster-polestar-pro": (FOUR_FOLD, 2, 140, {}),
    "red-rooster-rumbler": (FOUR_FOLD, 2, 150, {}),
    "red-rooster-rumbler-gt": (FOUR_FOLD, 2, 152, {}),  # matte, the only finish
    "red-rooster-vertex": (FOUR_FOLD, 2, 156, {}),
    "rlz-carbon-interceptor-650-fuel-tank-cover": (RLZ, 69, 1898, {}),
    "rlz-carbon-interceptor-650-heat-shield": (RLZ, 70, 1918, {}),
    "rlz-carbon-interceptor-650-heel-guard": (RLZ, 72, 1958, {"crop": (0, 0, 1, 0.82)}),  # the RLZ logo sits under the part
    "rlz-carbon-interceptor-650-front-fender": (RLZ, 72, 1959, {"crop": (0, 0, 1, 0.5)}),  # the picture holds two fenders; the page shows the top one
    "rlz-carbon-interceptor-650-side-panels": (RLZ, 73, 1981, {}),
    "rlz-carbon-continental-gt-650-heat-shield": (RLZ, 75, 1918, {}),
    "rlz-carbon-continental-gt-650-front-fender": (RLZ, 76, 1959, {"crop": (0, 0, 1, 0.5)}),
    "pro-spec-easy-clutch": (PRO_SPEC, 3, 153, {"crop": (0, 0.1, 1, 1)}),  # Pro-Spec logo along the top edge
    "pro-spec-easy-tags": (PRO_SPEC, 7, 195, {}),
    "mototredz-mono-rear-shock-cover": (MOTOTREDZ, 3, 72, {}),
    "mototredz-tank-traction-pads": (MOTOTREDZ, 4, 86, {"crop": (0, 0, 1, 0.5), "dark": 120}),  # the lower half is two photos on a bike; the brand watermark behind the pads is light grey
}

# why a product has no picture: its catalogue shows it only on a bike, in a poster, or as a pattern
SKIPPED = "forged and bike-mounted RLZ parts, Powertronic ECU (poster), Pro-Spec Easy Ride/Cruz/Park/Brake, Mototredz fork, speedo and fuel-cap items and tank pads universal"


def load(doc, page_no, xref, opts):
    """RGBA pixmap of the picture as the catalogue shows it."""
    page = doc[page_no - 1]
    if opts.get("render"):
        box = next(i["bbox"] for i in page.get_image_info(xrefs=True) if i["xref"] == xref)
        z = 4.0
        pix = page.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=pymupdf.Rect(box) & page.rect, alpha=False)
    else:
        smask = next(i[1] for i in page.get_images(full=True) if i[0] == xref)
        pix = pymupdf.Pixmap(doc, xref)
        if pix.colorspace.n not in (1, 3):  # CMYK cannot be saved as PNG
            pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
        if pix.alpha:
            pix = pymupdf.Pixmap(pix, 0)  # drop the embedded alpha: the mask below is the source of truth
        if smask:
            pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, smask))
    if pix.colorspace.n == 1:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    if not pix.alpha:
        pix = pymupdf.Pixmap(pix, 1)
    c = opts.get("crop")
    if c:
        w, h = pix.width, pix.height
        pix = crop(pix, int(c[0] * w), int(c[1] * h), int(c[2] * w), int(c[3] * h))
    return pix


def crop(pix, x0, y0, x1, y1):
    """Copy of a rectangle (PyMuPDF's own clip argument misreports sizes on large pictures)."""
    n, w, px = pix.n, pix.width, pix.samples  # .samples copies the whole picture on every access: read it once
    rows = b"".join(px[(y * w + x0) * n : (y * w + x1) * n] for y in range(y0, y1))
    return pymupdf.Pixmap(pix.colorspace, x1 - x0, y1 - y0, rows, bool(pix.alpha))


def scaled(pix, max_side):
    s = min(1.0, max_side / max(pix.width, pix.height))
    if s == 1.0:
        return pix
    return pymupdf.Pixmap(pix, max(1, round(pix.width * s)), max(1, round(pix.height * s)))


def background(pix):
    """Mask (1 = background) of pixels reachable from the edge through transparent or near-white pixels."""
    w, h = pix.width, pix.height
    px = pix.samples
    bg = bytearray(w * h)

    def is_bg(i):
        o = i * 4
        return px[o + 3] < 24 or (px[o] >= WHITE and px[o + 1] >= WHITE and px[o + 2] >= WHITE)

    todo = deque()
    for x in range(w):
        todo.append(x)
        todo.append((h - 1) * w + x)
    for y in range(h):
        todo.append(y * w)
        todo.append(y * w + w - 1)
    while todo:
        i = todo.pop()
        if bg[i] or not is_bg(i):
            continue
        bg[i] = 1
        x = i % w
        if x:
            todo.append(i - 1)
        if x < w - 1:
            todo.append(i + 1)
        if i >= w:
            todo.append(i - w)
        if i < w * (h - 1):
            todo.append(i + w)
    return bg


def cut(pix, dark=None):
    """Transparent-background RGBA pixmap, cropped to the product."""
    # find the product on a small copy first: some pictures are 3000 px wide with the product in the middle
    small = scaled(pix, 600)
    sbg = background(small)
    sw, sh = small.width, small.height
    cols = [x for x in range(sw) if any(not sbg[y * sw + x] for y in range(sh))]
    rows = [y for y in range(sh) if any(not sbg[y * sw + x] for x in range(sw))]
    if not cols or not rows:
        raise SystemExit("nothing left after removing the background")
    k = pix.width / sw
    pad = 6
    pix = crop(pix, max(0, int(cols[0] * k) - pad), max(0, int(rows[0] * k) - pad), min(pix.width, int((cols[-1] + 1) * k) + pad), min(pix.height, int((rows[-1] + 1) * k) + pad))
    pix = scaled(pix, MAX_SIDE)

    w, h = pix.width, pix.height
    px = pix.samples
    bg = background(pix)
    # soften the fringe: a light pixel touching the background is half-background, not product
    for _ in range(2):
        edge = []
        for i in range(w * h):
            if bg[i]:
                continue
            o = i * 4
            if min(px[o], px[o + 1], px[o + 2]) < 215:
                continue
            x, y = i % w, i // w
            if (x and bg[i - 1]) or (x < w - 1 and bg[i + 1]) or (y and bg[i - w]) or (y < h - 1 and bg[i + w]):
                edge.append(i)
        for i in edge:
            bg[i] = 1
    if dark:
        for i in range(w * h):
            o = i * 4
            if not bg[i] and min(px[o], px[o + 1], px[o + 2]) > dark:
                bg[i] = 1
    out = bytearray(px)
    for i in range(w * h):
        if bg[i]:
            out[i * 4 + 3] = 0
    cols = [x for x in range(w) if any(not bg[y * w + x] for y in range(h))]
    rows = [y for y in range(h) if any(not bg[y * w + x] for x in range(w))]
    x0, x1, y0, y1 = cols[0], cols[-1] + 1, rows[0], rows[-1] + 1
    rgba = bytearray()
    for y in range(y0, y1):
        rgba += out[(y * w + x0) * 4 : (y * w + x1) * 4]
    return pymupdf.Pixmap(pymupdf.csRGB, x1 - x0, y1 - y0, bytes(rgba), True)


def main():
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    folder = Path(args[0])
    sheet = Path(args[args.index("--sheet") + 1]) if "--sheet" in args else None
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    docs, meta = {}, {}
    for pid, (pdf, page_no, xref, opts) in PICKS.items():
        doc = docs.setdefault(pdf, pymupdf.open(folder / pdf))
        pix = cut(load(doc, page_no, xref, opts), opts.get("dark"))
        pix.save(OUT_DIR / f"{pid}.png")
        meta[pid] = {"file": f"/accessories/{pid}.png", "width": pix.width, "height": pix.height}
        print(f"{pid}: {pix.width}x{pix.height}")
    OUT_JSON.write_text(json.dumps(meta, indent=1) + "\n", encoding="utf-8")
    print(f"{len(meta)} pictures. No picture for: {SKIPPED}")
    if sheet:
        sheet.mkdir(parents=True, exist_ok=True)
        for pid in meta:
            (sheet / f"{pid}.png").write_bytes((OUT_DIR / f"{pid}.png").read_bytes())


main()
