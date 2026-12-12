# 004 · Redline: red, white and black identity (2026-12-13)

**Decision.** The storefront moves from petrol teal and graphite to the owner's logo palette: signal red, white and black. The user chose direction C "Redline" from three rendered comps (`docs/design/redesign-directions.html`).

**Reverses.** DESIGN.md's "One Accent Rule" (teal), the graphite header, IBM Plex Sans, 8px corners, and the "red means doesn't fit" half of the Fitment-Only Rule.

**Keeps.** Boodmo's catalogue structure, light mode only, no animation, 48px targets, fitment words plus icon plus colour, Lucide line icons, tabular figures.

**Fitment colours.** Red is now the brand and action colour, so "Doesn't fit" is an ink-black chip or panel with a cross icon and words. Fits stays green, Check stays amber. Red is never a fitment state. Form validation errors use deep red (`accent-strong`) with words.

**Red values.** Logo red #FE0000 gets only 4.03:1 on white, so it is used in the logo files and large graphics only. UI red is #E10000 (5.0:1 with white text); hover #B80000.

**Type.** Archivo (variable width and weight, with italic): wide heavy italic headings echo the wordmark's wide "DemanD"; text stays upright at normal width. Replaces IBM Plex Sans.

**Logo.** Traced from the supplied PDF raster (3508x2480, flat image, no vector source) into `apps/web/public/brand/*.svg`. Replace with the designer's original vector when it exists. The logo's black wheels and text vanish on dark grounds, so it sits on white (header, a white plate in the footer) or uses the white version.

**Follow-ups.** DESIGN.md and `.impeccable/design.json` are rewritten by impeccable's documenter after the finish review, not by hand. The phone number shown comes from the logo plate and needs the owner's confirmation.
