# 010: Our own category icons; no pictures cut from the drawings

Date: 2026-12-17.

## Icons
The stock Lucide category icons (lightbulb for electricals, lifebuoy for wheels, armchair for body, sliders for the clutch) read as generic and AI-made. The twelve category icons and the bike glyph are now drawn by hand in `src/components/icons.tsx`: one 32 px grid, 2 px stroke, square ends, mitred corners, so they sit with the parts books' technical drawings and the 2 px corners of the Redline system. Lucide stays for plain interface glyphs (search, cart, menu, arrows, zoom). DESIGN.md still says "one line-icon set (Lucide)": it must be updated through impeccable's documenter, not by hand.

## Part pictures
Tried: cropping the parts books' drawings around each part's key. Rejected. A key marks its number circle, and the part sits some way off along a leader line, among overlapping exploded parts, so a crop shows neighbours, half-parts and clutter, and wrong-looking crops for fitment-critical parts would mislead. The drawing with the key ringed (the part page's "Where it sits" picture, and the viewer) is the honest picture. Real photographs wait for the distributor or sellers; until then cards keep the category icon. Whether the drawings may be shown at all is still open (decision 007 / docs, legal advice pending).
