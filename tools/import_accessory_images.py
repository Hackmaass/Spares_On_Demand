"""Cut out the performance-accessory product pictures from the brands' catalogue PDFs.

usage: python tools/import_accessory_images.py "<folder holding the PDFs>" [--only <id prefix>]   (--only redoes just those products)
needs: pip install pymupdf   (nothing else: the cut-out is done here, in plain Python)

Writes apps/web/public/accessories/<product id>.png (cutout: transparent background) or .jpg (photo), longest side
900 px at most and never enlarged, and apps/web/src/server/accessories/images.json (id -> file, kind, width, height).

How a picture is cut out
  1. take the picture the catalogue pairs with the product (PICKS below: a human matched each one against the
     rendered page, because captions in these files do not line up with image order)
  2. apply the PDF's own transparency mask where it has one, and convert CMYK to RGB
  3. flood-fill from the edges through transparent or near-white pixels: that is the background. Only pixels
     connected to the edge go, so white inside the product (a chrome highlight, a hole) stays
  4. soften the 1 px fringe, crop to what is left, scale down if large

Studio shots on a plain background are cut out ("cutout"). Products the catalogues show only mounted on a bike, or
on a dark poster, keep that photo as it is, cropped to the part ("photo", PHOTOS below): cutting a dark part out of
a busy photo without a segmentation model would be a guess. A product the catalogue has no picture of gets none.
"""

import json
import sys
from collections import deque
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "apps/web/public/accessories"
OUT_JSON = ROOT / "apps/web/src/server/accessories/images.json"
MAX_SIDE = 900
GROUND = (244, 244, 244)  # the picture tile colour on the page (--color-ground): a photo's soft edge mask fades into it
WHITE = 244  # a pixel is background when every channel is at least this and it touches the background

FOUR_FOLD = "Four Fold _ June _ 2026.pdf"  # Red Rooster
RLZ = "RLZ Carbon Catalog - December 2025.pdf"
PRO_SPEC = "Catalogue.pdf"
MOTOTREDZ = "MOTOTREDZ PRODUCT CATALOGUE.pdf"
POWERTRONIC = "POWERTRONIC Pricelist APRIL.pdf"
CRANK1_CARBON = "CRANK1 CARBON BRAKE PAD PDF.pdf"
CRANK1_CERAMIC = "CRANK1 CERAMIC BRAKE PADS PDF.pdf"
CRANK1_SINTERED = "CRANK1 SINTERED BRAKE PAD PDF.pdf"
CRANK1_CHAIN = "CRANK1 CHAIN & SPROCKET SET PDF.pdf"
CRANK1_SEAL = "CRANK1 FORK OIL & DUST SEAL PDF.pdf"
CRANK1_FILTER = "CRANK1 OIL FILTER PDF.pdf"
CRANK1_AGM = "CRANK1 SBK BATTERY PDF.pdf"
CRANK1_SODIUM = "CRANK1 SODIUM-ION BATTERIES.pdf"
CRANK1_CHARGER = "CRANK1 CHARGER PDF.pdf"

# product id -> (pdf, page number from 1, image xref, options)
# Red Rooster shows black, matte and polish of each exhaust: the black one is used when there is one (it cuts out
# cleanest); otherwise matte, then polish. options: crop=(x0,y0,x1,y1) as fractions of the picture; render=True
# draws the page region instead of reading the raw image (when the page crops or masks it, and nothing is printed over
# it); dark=N keeps only pixels darker than N (a light watermark behind a black part); white=N sets the lightest
# channel value taken for background (default 244); erase=[boxes] clears parts of the picture first; specks=F drops
# islands smaller than F of the largest one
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
    "pro-spec-easy-ride": (PRO_SPEC, 5, 175, {}),
    "mototredz-fork-seal-cover": (MOTOTREDZ, 2, 30, {"erase": [(0, 0.38, 0.34, 1), (0.34, 0.47, 0.5, 1)], "white": 225, "specks": 0.02}),  # an inset photo of a bike sits under the product
    "mototredz-speedo-screen-protector": (MOTOTREDZ, 5, 96, {}),
    "mototredz-tank-traction-pads": (MOTOTREDZ, 4, 86, {"crop": (0, 0, 1, 0.5), "dark": 120}),  # the lower half is two photos on a bike; the brand watermark behind the pads is light grey
    "red-rooster-blaze": (FOUR_FOLD, 1, 36, {}),
    "red-rooster-altair": (FOUR_FOLD, 1, 58, {}),
    "red-rooster-polaris-200": (FOUR_FOLD, 1, 61, {}),
    "red-rooster-polaris": (FOUR_FOLD, 1, 64, {}),
    "red-rooster-celesta-max": (FOUR_FOLD, 1, 31, {}),
    "red-rooster-galactic": (FOUR_FOLD, 2, 162, {}),
    "red-rooster-galactic-duke-390-2025": (FOUR_FOLD, 2, 180, {}),
    "red-rooster-pegasus": (FOUR_FOLD, 2, 164, {}),
    "red-rooster-pegasus-rs": (FOUR_FOLD, 2, 168, {}),
    "red-rooster-celesta": (FOUR_FOLD, 2, 172, {}),
    "red-rooster-celesta-pro": (FOUR_FOLD, 2, 176, {}),
    "red-rooster-luna": (FOUR_FOLD, 2, 160, {}),
    "rlz-carbon-zx-10r-heel-guards": (RLZ, 4, 618, {}),
    "rlz-carbon-zx-10r-tank-side-panels": (RLZ, 4, 616, {}),
    "rlz-carbon-zx-10r-rear-seat-cowl": (RLZ, 6, 666, {}),
    "rlz-carbon-zx-10r-front-nose-fairing": (RLZ, 6, 664, {}),
    "rlz-carbon-zx-10r-tail-fairing": (RLZ, 7, 691, {}),
    "rlz-carbon-zx-10r-side-fairings": (RLZ, 7, 689, {}),
    "rlz-carbon-zx-10r-chain-guard": (RLZ, 8, 716, {}),
    "rlz-carbon-zx-10r-belly-pan": (RLZ, 8, 714, {}),
    "rlz-carbon-zx-10r-main-fairings": (RLZ, 9, 741, {}),
    "rlz-carbon-zx-10r-front-fender": (RLZ, 9, 739, {}),
    "rlz-carbon-zx-10r-tail-winglets": (RLZ, 10, 766, {}),
    "rlz-carbon-zx-10r-dash-board-panels": (RLZ, 10, 764, {}),
    "rlz-carbon-zx-10r-airbox-cover": (RLZ, 11, 792, {}),
    "rlz-carbon-zx-10r-middle-seat-panel": (RLZ, 11, 790, {}),
    "rlz-carbon-s-1000-rr-front-fender": (RLZ, 13, 828, {}),
    "rlz-carbon-s-1000-rr-belly-pan": (RLZ, 14, 847, {}),
    "rlz-carbon-s-1000-rr-m1000rr-replica-front-fender": (RLZ, 16, 872, {}),
    "rlz-carbon-s-1000-rr-tank-airbox-cover": (RLZ, 17, 905, {"specks": 0.3, "white": 225, "crop": (0, 0.15, 1, 1)}),
    "rlz-carbon-s-1000-rr-tank-side-panels": (RLZ, 18, 921, {}),
    "rlz-carbon-s-1000-rr-swing-arm-covers": (RLZ, 18, 923, {"specks": 0.3, "white": 215, "crop": (0, 0, 0.78, 1)}),
    "rlz-carbon-s-1000-rr-dashboard-side-covers": (RLZ, 19, 947, {}),
    "rlz-carbon-s-1000-rr-chassis-covers": (RLZ, 19, 945, {}),
    "rlz-carbon-s-1000-rr-engine-guard": (RLZ, 20, 970, {"specks": 0.02}),
    "rlz-carbon-s-1000-rr-rear-hugger": (RLZ, 21, 986, {}),
    "rlz-carbon-s-1000-rr-rear-seat-cowl": (RLZ, 34, 1221, {}),
    "rlz-carbon-s-1000-rr-rear-seat-panel": (RLZ, 34, 1219, {"specks": 0.02}),
    "rlz-carbon-s-1000-rr-undertail": (RLZ, 37, 1268, {"specks": 0.02}),
    "rlz-carbon-s-1000-rr-2015-2018-belly-pan": (RLZ, 40, 1322, {"specks": 0.02}),
    "rlz-carbon-s-1000-rr-2015-2018-frame-covers": (RLZ, 40, 1324, {}),
    "rlz-carbon-panigale-front-fender": (RLZ, 48, 1471, {}),
    "rlz-carbon-panigale-exhaust-guard": (RLZ, 48, 1469, {}),
    "rlz-carbon-panigale-heel-guards": (RLZ, 50, 1510, {}),
    "rlz-carbon-panigale-chain-guard": (RLZ, 50, 1508, {}),
    "rlz-carbon-panigale-rear-hugger": (RLZ, 51, 1533, {}),
    "rlz-carbon-zx-6r-rear-seat-cowl": (RLZ, 53, 1563, {}),
    "rlz-carbon-zx-6r-tank-cover": (RLZ, 53, 1561, {}),
    "rlz-carbon-zx-6r-tank-side-panels": (RLZ, 55, 1613, {}),
    "rlz-carbon-zx-6r-tail-fairing": (RLZ, 55, 1611, {}),
    "rlz-carbon-zx-6r-2024-front-fender": (RLZ, 56, 1638, {}),
    "rlz-carbon-zx-6r-2019-2023-front-main-fairings": (RLZ, 61, 1736, {}),
    "rlz-carbon-zx-6r-2019-2023-front-headlight-fairing": (RLZ, 61, 1738, {}),
    "rlz-carbon-zx-6r-2019-2023-front-fender": (RLZ, 62, 1763, {}),
    "rlz-carbon-zx-6r-2019-2023-side-fairings": (RLZ, 62, 1765, {}),
    "rlz-carbon-z900-engine-covers": (RLZ, 64, 1799, {}),
    "rlz-carbon-z900-lower-side-fairings": (RLZ, 64, 1798, {"crop": (0, 0, 1, 0.86), "specks": 0.05}),
    "rlz-carbon-z900-rear-hugger": (RLZ, 65, 1824, {"crop": (0, 0, 1, 0.86), "specks": 0.05}),
    "rlz-carbon-z900-frame-covers": (RLZ, 66, 1839, {"crop": (0, 0, 1, 0.86), "specks": 0.05}),
    "rlz-carbon-z900-heel-guards": (RLZ, 66, 1838, {"crop": (0, 0, 1, 0.86), "specks": 0.05}),
    "rlz-carbon-z900-front-fender": (RLZ, 67, 1868, {}),
    "rlz-carbon-ninja-300-fuel-tank-cover": (RLZ, 82, 2158, {"specks": 0.02}),
    "rlz-carbon-ninja-300-front-fender": (RLZ, 82, 2156, {"specks": 0.02}),
    "rlz-carbon-dominar-clutch-cover-protector": (RLZ, 88, 2286, {}),
    "rlz-carbon-dominar-tank-slider": (RLZ, 89, 2308, {"specks": 0.02}),
    "rlz-carbon-dominar-frame-covers": (RLZ, 89, 2310, {"specks": 0.02}),
    "rlz-carbon-r15-v4-front-fender": (RLZ, 95, 2434, {}),
    "rlz-carbon-mt-15-v2-front-fender": (RLZ, 97, 2466, {}),
}

# the battery with its size arrows, in the top right corner of every SBK page
BATTERY = (0.6, 0.086, 0.965, 0.305)

# photos kept as they are: (pdf, page, xref, options) -- the catalogue shows these only on a bike or in a poster.
# Where two pictures share a page, the left caption goes with the left picture (checked against the rendered pages).
PHOTOS = {
    "rlz-carbon-interceptor-650-heat-shield-forged": (RLZ, 71, 1938, {}),
    "rlz-carbon-continental-gt-650-heat-shield-forged": (RLZ, 75, 1938, {}),
    "rlz-carbon-interceptor-650-manifold-covers": (RLZ, 73, 1983, {}),
    "rlz-carbon-himalayan-exhaust-cat-pipe-guard": (RLZ, 78, 2069, {}),
    "rlz-carbon-himalayan-front-fender": (RLZ, 78, 2070, {}),
    "rlz-carbon-himalayan-exhaust-guard": (RLZ, 79, 2093, {}),
    "rlz-carbon-himalayan-bend-pipe-guard": (RLZ, 79, 2092, {}),
    "rlz-carbon-himalayan-side-panels": (RLZ, 80, 2116, {}),
    "rlz-carbon-himalayan-rear-fender": (RLZ, 80, 2115, {}),
    "powertronic-ecu": (POWERTRONIC, 1, 10, {"crop": (0.06, 0.19, 0.94, 0.67)}),  # the cover is a poster: keep the unit, drop the text below
    "pro-spec-easy-cruz": (PRO_SPEC, 8, 209, {}),
    "pro-spec-easy-park": (PRO_SPEC, 10, 231, {}),
    "mototredz-speedo-protection-casing": (MOTOTREDZ, 6, 114, {}),
    "mototredz-tank-pads-universal": (MOTOTREDZ, 7, 127, {}),  # the catalogue shows the pad as its printed design
    "mototredz-fuel-cap-shield": (MOTOTREDZ, 8, 141, {}),
    "rlz-carbon-zx-10r-sub-frame-cover": (RLZ, 5, 642, {"crop": (0, 0.3, 1, 0.85)}),
    "rlz-carbon-zx-10r-chassis-covers": (RLZ, 5, 641, {"crop": (0, 0.06, 1, 0.61)}),
    "rlz-carbon-panigale-shock-guard": (RLZ, 49, 1494, {}),
    "rlz-carbon-zx-6r-rear-hugger": (RLZ, 54, 1587, {}),
    "rlz-carbon-zx-6r-heel-guards": (RLZ, 54, 1586, {}),
    "rlz-carbon-rc-390-clutch-cover-protector": (RLZ, 84, 2192, {}),
    "rlz-carbon-rc-390-magnet-cover-protector": (RLZ, 84, 2191, {}),
    "rlz-carbon-vitpilen-svartpilen-250-magnet-cover-protector": (RLZ, 86, 2241, {}),
    "rlz-carbon-vitpilen-svartpilen-250-clutch-cover-protector": (RLZ, 86, 2240, {}),
    "rlz-carbon-dominar-tail-fairing-sliders": (RLZ, 88, 2285, {}),
    "rlz-carbon-duke-magnet-cover-protector": (RLZ, 91, 2355, {}),
    "rlz-carbon-duke-clutch-cover-protector": (RLZ, 91, 2354, {}),
    "rlz-carbon-adventure-magnet-cover-protector": (RLZ, 93, 2241, {}),
    "rlz-carbon-adventure-clutch-cover-protector": (RLZ, 93, 2394, {}),
    "rlz-carbon-rs457-extended-front-fender": (RLZ, 99, 2496, {"crop": (0, 0.42, 1, 0.98)}),
    "crank1-battery-cb20l-bs": (CRANK1_AGM, 2, 32, {"crop": BATTERY}),
    "crank1-battery-cb16-bs": (CRANK1_AGM, 3, 35, {"crop": BATTERY}),
    "crank1-battery-cb14l-bs": (CRANK1_AGM, 4, 38, {"crop": BATTERY}),
    "crank1-battery-cb14-bs": (CRANK1_AGM, 5, 41, {"crop": BATTERY}),
    "crank1-battery-cb14s": (CRANK1_AGM, 6, 44, {"crop": BATTERY}),
    "crank1-battery-cb12a-bs": (CRANK1_AGM, 7, 47, {"crop": BATTERY}),
    "crank1-battery-cb12b-bs": (CRANK1_AGM, 8, 50, {"crop": BATTERY}),
    "crank1-battery-cb12-bs": (CRANK1_AGM, 9, 53, {"crop": BATTERY}),
    "crank1-battery-cb10s": (CRANK1_AGM, 10, 56, {"crop": BATTERY}),
    "crank1-battery-cb7b-bs": (CRANK1_AGM, 12, 62, {"crop": BATTERY}),
    "crank1-battery-cb7s-bs": (CRANK1_AGM, 13, 65, {"crop": BATTERY}),
    "crank1-charger-f3500": (CRANK1_CHARGER, 7, 22, {"crop": (0.23, 0.135, 0.8, 0.46)}),
    # one picture for the whole series: the catalogue does not show these part by part (index.ts says so on the page)
    "crank1-chain": (CRANK1_CHAIN, 4, 73, {"crop": (0.645, 0.36, 1, 0.8)}),
    "crank1-front-sprocket": (CRANK1_CHAIN, 5, 80, {"crop": (0.548, 0.57, 0.738, 0.87)}),
    "crank1-rear-sprocket": (CRANK1_CHAIN, 5, 80, {"crop": (0.64, 0.26, 1, 0.69)}),
    "crank1-seal": (CRANK1_SEAL, 4, 73, {"crop": (0.45, 0.1, 0.95, 0.45)}),
    "crank1-oil-filter": (CRANK1_FILTER, 4, 65, {"crop": (0.4, 0.24, 0.92, 0.5)}),
}

# CRANK1 pack shots: product id -> image number in that PDF. Each fitment page prints the code above its pack, so these
# came from the page positions (largest copy of each), then were checked by eye against the code printed on the pack.
PACKS = {
    CRANK1_CARBON: {
        "crank1-carbon-pads-cfb017": 11520,
        "crank1-carbon-pads-cfb036": 10142,
        "crank1-carbon-pads-cfb041": 14250,
        "crank1-carbon-pads-cfb046": 11479,
        "crank1-carbon-pads-cfb069": 13105,
        "crank1-carbon-pads-cfb083": 16577,
        "crank1-carbon-pads-cfb093": 17920,
        "crank1-carbon-pads-cfb132": 13580,
        "crank1-carbon-pads-cfb181": 9960,
        "crank1-carbon-pads-cfb182": 14050,
        "crank1-carbon-pads-cfb183": 11287,
        "crank1-carbon-pads-cfb241": 14037,
        "crank1-carbon-pads-cfb244-4": 17258,
        "crank1-carbon-pads-cfb291": 13587,
        "crank1-carbon-pads-cfb312": 10155,
        "crank1-carbon-pads-cfb316": 12663,
        "crank1-carbon-pads-cfb346": 11737,
        "crank1-carbon-pads-cfb4-223": 15530,
        "crank1-carbon-pads-cfb406-4": 13323,
        "crank1-carbon-pads-cfb412": 14449,
        "crank1-carbon-pads-cfb427": 13091,
        "crank1-carbon-pads-cfb452": 11483,
        "crank1-carbon-pads-cfb471": 13611,
        "crank1-carbon-pads-cfb606": 12203,
        "crank1-carbon-pads-cfb622": 13607,
        "crank1-carbon-pads-cfb632": 15291,
        "crank1-carbon-pads-cfb634": 13834,
        "crank1-carbon-pads-cfb662": 645,
        "crank1-carbon-pads-cfb691": 15324,
        "crank1-carbon-pads-cfb692": 11507,
        "crank1-carbon-pads-cfb694": 14831,
        "crank1-carbon-pads-cfb714": 13813,
        "crank1-carbon-pads-cfb743": 2118,
        "crank1-carbon-pads-cfb744": 9931,
        "crank1-carbon-pads-cfb754": 11273,
        "crank1-carbon-pads-cfb757": 12670,
        "crank1-carbon-pads-cfb783": 11294,
        "crank1-carbon-pads-cfb854": 11280,
        "crank1-carbon-pads-cfb896": 17562,
        "crank1-carbon-pads-cfb902": 9964,
        "crank1-carbon-pads-cfb904": 11260,
        "crank1-carbon-pads-cfb914": 14630,
        "crank1-carbon-pads-cfb922": 13573,
        "crank1-carbon-pads-cfb973": 13600,
        "crank1-carbon-pads-cfb976": 17892,
    },
    CRANK1_CERAMIC: {
        "crank1-ceramic-pads-crm0109": 2820,
        "crank1-ceramic-pads-crm043-2": 1322,
        "crank1-ceramic-pads-crm052-4": 866,
        "crank1-ceramic-pads-crm063": 879,
        "crank1-ceramic-pads-crm0709": 1398,
        "crank1-ceramic-pads-crm071": 3153,
        "crank1-ceramic-pads-crm1309": 422,
        "crank1-ceramic-pads-crm234": 498,
        "crank1-ceramic-pads-crm253": 1080,
        "crank1-ceramic-pads-crm262": 1860,
        "crank1-ceramic-pads-crm269": 926,
        "crank1-ceramic-pads-crm2809": 2816,
        "crank1-ceramic-pads-crm281": 867,
        "crank1-ceramic-pads-crm282": 503,
        "crank1-ceramic-pads-crm300": 1854,
        "crank1-ceramic-pads-crm344": 1107,
        "crank1-ceramic-pads-crm359": 183,
        "crank1-ceramic-pads-crm361": 553,
        "crank1-ceramic-pads-crm371": 1856,
        "crank1-ceramic-pads-crm400": 1913,
        "crank1-ceramic-pads-crm4174": 675,
        "crank1-ceramic-pads-crm434": 3322,
        "crank1-ceramic-pads-crm438": 3872,
        "crank1-ceramic-pads-crm443": 3380,
        "crank1-ceramic-pads-crm469": 428,
        "crank1-ceramic-pads-crm471": 500,
        "crank1-ceramic-pads-crm479": 185,
        "crank1-ceramic-pads-crm534": 1079,
        "crank1-ceramic-pads-crm553": 1171,
        "crank1-ceramic-pads-crm634": 2817,
        "crank1-ceramic-pads-crm651": 1257,
        "crank1-ceramic-pads-crm651-2": 1172,
        "crank1-ceramic-pads-crm679": 3007,
        "crank1-ceramic-pads-crm689": 1377,
        "crank1-ceramic-pads-crm741": 944,
        "crank1-ceramic-pads-crm761": 501,
        "crank1-ceramic-pads-crm771": 2996,
        "crank1-ceramic-pads-crm842": 499,
        "crank1-ceramic-pads-crm859": 184,
        "crank1-ceramic-pads-crm8609": 347,
        "crank1-ceramic-pads-crm9009": 2821,
        "crank1-ceramic-pads-crm953": 1012,
    },
    CRANK1_SINTERED: {
        "crank1-sintered-pads-cb017": 10993,
        "crank1-sintered-pads-cb036": 9801,
        "crank1-sintered-pads-cb041": 1754,
        "crank1-sintered-pads-cb046": 10965,
        "crank1-sintered-pads-cb069": 12237,
        "crank1-sintered-pads-cb083": 15224,
        "crank1-sintered-pads-cb093": 16465,
        "crank1-sintered-pads-cb132": 12764,
        "crank1-sintered-pads-cb181": 404,
        "crank1-sintered-pads-cb182": 13157,
        "crank1-sintered-pads-cb183": 10815,
        "crank1-sintered-pads-cb194": 14204,
        "crank1-sintered-pads-cb241": 13144,
        "crank1-sintered-pads-cb244-4": 15865,
        "crank1-sintered-pads-cb274": 16906,
        "crank1-sintered-pads-cb291": 12778,
        "crank1-sintered-pads-cb312": 9821,
        "crank1-sintered-pads-cb316": 11933,
        "crank1-sintered-pads-cb346": 11181,
        "crank1-sintered-pads-cb4-223": 14398,
        "crank1-sintered-pads-cb406-4": 12473,
        "crank1-sintered-pads-cb412": 13487,
        "crank1-sintered-pads-cb427": 12230,
        "crank1-sintered-pads-cb452": 10969,
        "crank1-sintered-pads-cb471": 3259,
        "crank1-sintered-pads-cb564": 3271,
        "crank1-sintered-pads-cb573": 3269,
        "crank1-sintered-pads-cb606": 11537,
        "crank1-sintered-pads-cb622": 12802,
        "crank1-sintered-pads-cb632": 14181,
        "crank1-sintered-pads-cb634": 12979,
        "crank1-sintered-pads-cb662": 9571,
        "crank1-sintered-pads-cb691": 14237,
        "crank1-sintered-pads-cb692": 11000,
        "crank1-sintered-pads-cb694": 13781,
        "crank1-sintered-pads-cb706": 12541,
        "crank1-sintered-pads-cb714": 12972,
        "crank1-sintered-pads-cb743": 13273,
        "crank1-sintered-pads-cb744": 641,
        "crank1-sintered-pads-cb754": 10801,
        "crank1-sintered-pads-cb757": 11950,
        "crank1-sintered-pads-cb783": 10822,
        "crank1-sintered-pads-cb854": 10808,
        "crank1-sintered-pads-cb896": 16117,
        "crank1-sintered-pads-cb902": 649,
        "crank1-sintered-pads-cb904": 10788,
        "crank1-sintered-pads-cb914": 13602,
        "crank1-sintered-pads-cb922": 12771,
        "crank1-sintered-pads-cb957": 1768,
        "crank1-sintered-pads-cb973": 12791,
        "crank1-sintered-pads-cb976": 16451,
        "crank1-sintered-pads-cb977": 1475,
    },
    CRANK1_SODIUM: {"crank1-sodium-battery": 97},  # the catalogue pictures one model, the CRX12-BS
}

# why a product has no picture: its catalogue shows it only on a bike, in a poster, or as a pattern
SKIPPED = "Pro-Spec Easy Brake (its page shows other, upcoming parts)"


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
    boxes = opts.get("erase")
    if boxes:
        w, h = pix.width, pix.height
        px = bytearray(pix.samples)
        for e in boxes:
            for y in range(int(e[1] * h), int(e[3] * h)):
                for x in range(int(e[0] * w), int(e[2] * w)):
                    px[(y * w + x) * 4 + 3] = 0
        pix = pymupdf.Pixmap(pix.colorspace, w, h, bytes(px), True)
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


def flatten(pix):
    """RGB pixmap: the picture laid over the tile colour, so its own transparency (soft edges) shows as the catalogue shows it."""
    px = pix.samples
    out = bytearray(pix.width * pix.height * 3)
    for i in range(pix.width * pix.height):
        a = px[i * 4 + 3]
        for c in range(3):
            out[i * 3 + c] = (px[i * 4 + c] * a + GROUND[c] * (255 - a)) // 255
    return pymupdf.Pixmap(pymupdf.csRGB, pix.width, pix.height, bytes(out), False)


def scaled(pix, max_side):
    s = min(1.0, max_side / max(pix.width, pix.height))
    if s == 1.0:
        return pix
    return pymupdf.Pixmap(pix, max(1, round(pix.width * s)), max(1, round(pix.height * s)))


def background(pix, white=WHITE):
    """Mask (1 = background) of pixels reachable from the edge through transparent or near-white pixels."""
    w, h = pix.width, pix.height
    px = pix.samples
    bg = bytearray(w * h)

    def is_bg(i):
        o = i * 4
        return px[o + 3] < 24 or (px[o] >= white and px[o + 1] >= white and px[o + 2] >= white)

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


def drop_specks(bg, w, h, frac):
    """Mark as background every island of product pixels smaller than `frac` of the largest island."""
    seen, islands = bytearray(w * h), []
    for start in range(w * h):
        if bg[start] or seen[start]:
            continue
        island, todo = [], [start]
        seen[start] = 1
        while todo:
            i = todo.pop()
            island.append(i)
            x = i % w
            for j in ((i - 1) if x else -1, (i + 1) if x < w - 1 else -1, i - w, i + w):
                if 0 <= j < w * h and not bg[j] and not seen[j]:
                    seen[j] = 1
                    todo.append(j)
        islands.append(island)
    biggest = max(len(i) for i in islands)
    for island in islands:
        if len(island) < frac * biggest:
            for i in island:
                bg[i] = 1


def cut(pix, dark=None, white=WHITE, specks=None):
    """Transparent-background RGBA pixmap, cropped to the product."""
    # find the product on a small copy first: some pictures are 3000 px wide with the product in the middle
    small = scaled(pix, 600)
    sbg = background(small, white)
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
    bg = background(pix, white)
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
    if specks:
        drop_specks(bg, w, h, specks)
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


def pack(doc, xref):
    """A pack shot with its own transparency mask, cropped to the pack and laid over the tile colour (a JPEG is a tenth of the PNG)."""
    pix = pymupdf.Pixmap(doc, xref)
    if pix.colorspace.n != 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    if pix.alpha:
        pix = pymupdf.Pixmap(pix, 0)
    pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, int(doc.xref_get_key(xref, "SMask")[1].split()[0])))
    w, h, a = pix.width, pix.height, pix.samples[3::4]
    rows = [y for y in range(h) if max(a[y * w : (y + 1) * w]) > 40]
    cols = [x for x in range(w) if max(a[x::w]) > 40]
    return flatten(scaled(crop(pix, cols[0], rows[0], cols[-1] + 1, rows[-1] + 1), MAX_SIDE))


def make(job):
    """Write one picture; returns its images.json entry."""
    folder, pid, kind, pdf, page_no, xref, opts = job
    doc = pymupdf.open(Path(folder) / pdf)
    if kind == "pack":
        pix, ext = pack(doc, xref), "jpg"
    elif kind == "photo":
        pix, ext = flatten(scaled(load(doc, page_no, xref, opts), MAX_SIDE)), "jpg"  # no alpha in a JPEG
    else:
        pix, ext = cut(load(doc, page_no, xref, opts), opts.get("dark"), opts.get("white", WHITE), opts.get("specks")), "png"
    out = OUT_DIR / f"{pid}.{ext}"
    pix.save(out, **({"jpg_quality": 82} if ext == "jpg" else {}))
    return pid, {"file": f"/accessories/{pid}.{ext}", "kind": "photo" if kind == "photo" else "cutout", "width": pix.width, "height": pix.height}


def main():
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    only = args[args.index("--only") + 1] if "--only" in args else ""
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jobs = [(args[0], pid, "cutout", *pick) for pid, pick in PICKS.items()]
    jobs += [(args[0], pid, "photo", *pick) for pid, pick in PHOTOS.items()]
    jobs += [(args[0], pid, "pack", pdf, 0, xref, {}) for pdf, packs in PACKS.items() for pid, xref in packs.items()]
    order = [j[1] for j in jobs]
    meta = json.loads(OUT_JSON.read_text(encoding="utf-8")) if only else {}
    with ProcessPoolExecutor(max_workers=6) as pool:
        meta.update(pool.map(make, [j for j in jobs if j[1].startswith(only)]))
    OUT_JSON.write_text(json.dumps({pid: meta[pid] for pid in order if pid in meta}, indent=1) + "\n", encoding="utf-8")
    print(f"{len(meta)} pictures. No picture for: {SKIPPED}")


if __name__ == "__main__":
    main()
