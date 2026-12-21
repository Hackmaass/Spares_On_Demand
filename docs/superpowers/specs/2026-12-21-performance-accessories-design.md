# Performance accessories category (short design)

The owner approved the design as stated in chat on 2026-12-21 ("yes go for it"): a Performance accessories category grouped by brand, fits as the catalogue states, no prices, Ask for price. (Pictures were left out at first; the owner asked for them later the same day: decision 012.) **The scope ruling below (Royal Enfield and universal products only) was NOT in what the owner approved; it is the assistant's provisional call and is put to the owner as a yes/no.**

## Intent
Add a **Performance accessories** category filled from five brand catalogues the owner supplied (`Downloads/Spares On Demand/accesories`): Pro-Spec, Red Rooster Performance, Mototredz, Powertronic (Race Dynamics PowerTRONIC ECU) and RLZ Carbon. These are third-party products, not parts-book parts, so they have no part numbers and are not checked by the fitment engine.

## Goals
- A 13th category on the home grid, footer, search and cart grids, `/categories` and the sitemap, with its own drawn icon (decision 010 style).
- `/c/performance-accessories`: products grouped by brand. Each card: name, finishes where the catalogue lists them, the "fits" lines as the catalogue states them, and an **Ask for price** link (prefilled WhatsApp message to the shop number; no personal data).
- Mobile first: 360 px, 48 px targets, long fits lists fold into a `<details>`.

## Non-goals / anti-goals
- No printed MRPs or prices (the shop quotes; rule 7 and decision 005). No photos or drawings from the brands' catalogues until the brands give permission.
- Nothing here touches `src/server/fitment` or the parts data. No fitment chip, no "Fits" claim of our own: the page says fit is as the brand states it and not checked against the bike.
- Not searchable and not narrowed by the saved bike in this pass.

## Scope ruling (provisional, the assistant's call; owner to confirm)
Only products that fit **Royal Enfield** or are **universal** are listed now. Products for other makes wait until those makes' catalogues are uploaded (the owner's own rule for the 11 "coming soon" makes). Left out for now: Red Rooster exhausts for Triumph, Bajaj, Honda, Jawa/Yezdi, KTM, Yamaha, Xpulse; about 75 RLZ pages (Kawasaki, BMW, Ducati, KTM, Husqvarna, Bajaj, Yamaha, Aprilia); the non-Royal-Enfield rows of the Powertronic table.

## Data rules
- One typed list in `src/server/accessories` (`BRANDS`, `ACCESSORIES`), every line from the catalogue; where a catalogue does not name the bikes, the card says so instead of guessing.
- Obvious spelling slips in bike names are corrected and recorded in the decision (Enfiled Interspector → Enfield Interceptor; "Continental 650" → Continental GT 650).
- Red Rooster pairings were read from the rendered pages, not from text order (text order is scrambled).

## Approaches
1. **Typed list in code + one category page (chosen).** Smallest; same pattern as the bike registry; extra makes are added by appending rows.
2. Database tables with an admin screen. Rejected: no sellers or editing need yet; a migration for ~50 rows.
3. Treat each as a part with a fake part number. Rejected: breaks "part number = product" and invites false fitment answers.
