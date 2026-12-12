# 002: Twelve bikes, Boodmo's layout, light and plain

Date: 2026-12-09. Status: accepted. Replaces the scope, catalogue and look of [001](001-gt650-demo-slice.md).

## Why
The user rejected the arcade demo ("a toy market"): follow Boodmo's UI/UX and catalogue buying steps strictly, light mode first, professional and premium, no animation, and use all the supplied catalogues.

## Look and layout
Structure from [dev/01 §4](../dev/01-reference-teardown.md), our own colours (graphite header, one petrol-teal accent), IBM Plex Sans, no motion. *The colours and type were replaced on 2026-12-13: see [004](004-redline-red-white-black.md).* Ratings, return promises and other things we cannot back are left out.

## Catalogue
`python tools/import_catalogue.py "<folder>"` writes one JSON per book into `apps/web/src/server/catalog/data/`. One part number is one product across books; each book adds fit rows for its bike. A "variant" is one book.

| Imported (one part number per row) | Not imported, and why |
|---|---|
| Bullet 350 ES BS6 · Classic 350 BS3, BS6 dual ABS, BS6 single ABS · Classic 500 BS3 · Continental GT 650 · Interceptor 650 · Himalayan BS3, BS6 · Meteor 350 Fireball, Stellar, Supernova | **Thunderbird 350/500** and **retired models**: several models side by side in columns, needs its own reader. **Hunter 350** file: an owner's manual, no part numbers. Wiring diagrams and a third-party service manual: not parts catalogues |

Reading rules learned from the books:
- Some numbers are printed oddly (`570130_NDVERSION`, `570435/A.`, `140542/-`) and are kept as printed; search ignores punctuation
- Where a section's first page still carries the previous section's table, that table goes to the previous section. In the Himalayan BS6 book three headings turned out to have no page of their own and were dropped. The importer prints each such move
- The importer stops on anything else it cannot read

## Fitment
The `version` rules in [dev/05 §2](../dev/05-business-logic.md) are deliberately cautious: some parts will show "Check version" where a mechanic knows the answer. Loosen a rule only with a test and a golden-set pair.

The books also list other bikes' items: kits headed "BSIV" in the Himalayan BS6 book, a 500 cc valve kit in the Classic 350 book, a "BS IV" silencer in both 650 books, an accessories section headed "Classic 500" inside the Classic 350 BS3 book. Such rows read "Check", not "Fits" and not "No", because the book does list them. A distributor or mechanic should settle each

## Known limits
- **Classic 500 BS3 and Classic 350 BS3 answer "Check" for many parts** (54% and 36%; other books 1 to 24%). These books list one number per colour on a single drawing position and name no paint sections. Reading colours out of the part names would fix most of it, and needs its own tests and golden pairs
- A few accessories that are true alternatives (guard in two materials) also read "Check"
- The golden set is provisional, read off the books. A mechanic's checked pairs are needed before launch
- Books give no production years, so the picker asks none
- Engine size, brakes and wheels are not shown: the book names don't state them
- The service kit appears only on bikes whose book lists all six hand-picked items
- No product photos, so cards show a category icon
- This demo scope does not settle the MVP platform question in CLAUDE.md

## Audit, 2026-12-09 (`/impeccable audit`): 16/20, good
Measured on a production build at 360 px: 145 to 149 KB gzip of JavaScript per page (budget 170), no layout shift, no horizontal overflow, no serious axe findings, detector clean. Timing was on a fast local machine, so the mid-range Android and 4G budgets are **not** verified.

Open, none blocking the demo:
- Drawing hotspots are 40 px (32 px on dense drawings), under the 48 px rule; each key also has a 48 px button in the list
- Checkout form errors use the same red as "Doesn't fit". Needs a decision on an error colour
- Drawings are PNG at one size, not AVIF/WebP with `srcset` (dev/02 §8)
- No screen reader or real-phone testing
- `/impeccable critique` (bike picker, product page, checkout) and `polish` are still to run before launch

