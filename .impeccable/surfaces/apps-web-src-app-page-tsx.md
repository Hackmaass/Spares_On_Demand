---
version: 1
slug: "apps-web-src-app-page-tsx"
primary_target: "apps/web/src/app/page.tsx"
related_targets: []
---

---
version: 1
slug: "apps-web-src-app-page-tsx"
primary_target: "apps/web/src/app/page.tsx"
related_targets: []
---

# Storefront: surface brief

Mode: Operate across the storefront, including home. Success is finding the right part and buying it.
Audience: Royal Enfield owners and independent mechanics.
User steer (2026-12-13, replaces the teal/graphite look): full visual redesign from the owner's logo (SOD logo plate.pdf): red, white and black, "super professional", identical feel on phone and desktop. Kept from 2026-12-09: Boodmo's catalogue structure, light mode first, no animation. Decided by the user from rendered comps (docs/design/redesign-directions.html): direction C "Redline"; "Doesn't fit" is an ink-black chip, never red.
Scope: the 12 parts catalogues that share one layout. Prices, sellers, delivery and checkout are mocked and labelled.

## Direction contract

THESIS: A race-livery parts counter. The site is dressed like the logo: white bodywork, signal red for everything you can press, black for structure, and one swept red slab that echoes the bike's tail. It refuses teal-and-grey generic shop chrome and refuses decoration that is not the logo's own geometry.
OWN-WORLD: Pure neutrals (no blue tint): white, #f4f4f4, ink #0b0b0b. One red (#E10000 for text-bearing use, 5.0:1 on white; the logo keeps #FE0000). Archivo only: wide heavy italic for headings, upright regular width for text, tabular figures. Square-cornered (2px) cards and controls, 1px neutral hairlines, 2px ink search field, skewed red marker before every h2 (the logo's lean). Black "your bike" strip under the header on every screen size. Fitment: green fits, amber check, ink-black doesn't fit, each with icon and words. Footer is black with the logo on a white plate and a red banner carrying URL and phone, as on the original plate.
STORY: Choose my bike (strip and hero picker), find the part by search, category or drawing, see that it fits, buy.
FIRST VIEWPORT: White header (menu, logo, ink-bordered search with red button, cart), black bike strip, then a red hero slab with a slanted lower edge: wide italic headline left, white picker card right (stacked on phones), primary red Search parts button.
FORM: Boodmo's marketplace layout (docs/dev/01 §1, §3), reskinned. seed: none (pinned), by the user's choice of comp C and the words "completely redesign", "red, white and black", "consistency throughout desktop and mobile".
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
