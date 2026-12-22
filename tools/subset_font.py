"""Cuts Archivo down to what the site uses. Google's files are 272 KB on a page with prices; these are a fraction of that.

Run again only when a heading or text style needs a weight, width or character outside the ranges below:
  pip install fonttools brotli
  python tools/subset_font.py <folder with Archivo.ttf and Archivo-Italic.ttf>   (github.com/google/fonts, ofl/archivo, the [wdth,wght] files)
"""
import io
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).parent.parent / "apps/web/src/app/fonts"
# Latin, its accents, dashes, quotes, bullet, ellipsis, primes, rupee, trademark, arrows, minus
CHARS = "U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2010-2015,U+2018-201E,U+2022,U+2026,U+2032-2033,U+20B9,U+2122,U+2190-2193,U+2205,U+2212"
FILES = {
    "Archivo.ttf": ("archivo.woff2", {"wght": (400, 800), "wdth": (100, 112)}),  # text, buttons, section titles
    "Archivo-Italic.ttf": ("archivo-italic.woff2", {"wght": 800, "wdth": (112, 118)}),  # .h1 and .display only
}

for source, (name, axes) in FILES.items():
    buffer = io.BytesIO()
    instancer.instantiateVariableFont(TTFont(Path(sys.argv[1]) / source), axes).save(buffer)
    font = TTFont(buffer)  # reloaded: the cut tables are only consistent once saved
    options = subset.Options(flavor="woff2", layout_features=["kern", "liga", "clig", "calt", "rlig", "rvrn", "mark", "mkmk", "ccmp", "locl", "tnum", "lnum"])
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=subset.parse_unicodes(CHARS))
    cutter.subset(font)
    subset.save_font(font, OUT / name, options)
    print(name, (OUT / name).stat().st_size)
