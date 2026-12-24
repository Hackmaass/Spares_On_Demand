# 012: Performance accessories category

Date: 2026-12-21. Scope and page layout superseded by [019](019-accessories-all-makes.md) (2026-12-24). Design: `docs/superpowers/specs/2026-12-21-performance-accessories-design.md`.

## Decision
A 13th category, **Performance accessories**, lists third-party products from five brand catalogues the owner supplied: Red Rooster Performance (exhausts), RLZ Carbon (carbon fibre), Powertronic (PowerTRONIC plug-in ECU by Race Dynamics), Pro-Spec and Mototredz. 50 products today.

- Data is a typed list in `apps/web/src/server/accessories` (not parts-book data, not in the database). The category page `/c/performance-accessories` renders it by brand; the fitment engine and `src/server/fitment` are untouched.
- Each card shows the **fits lines as the catalogue states them**. Where a catalogue does not name the bikes the card says so and asks the buyer to ask us. The page says fit is not checked against the buyer's bike.
- **No prices.** The catalogues print MRPs (Mototredz) and a price table (Powertronic); none is shown or stored (rule 7, decision 005). **Ask for price** opens a prefilled WhatsApp message to the shop number with the product name only.
- **Pictures: yes, from the brands' own catalogues** (owner's call, 2026-12-21, after the first version shipped without them pending permission; the owner then asked for every product to show its catalogue picture). `tools/import_accessory_images.py` writes them to `apps/web/public/accessories/`. 49 of the 50 products have one. 34 are studio shots with the plain background removed (transparent PNG; flood fill from the edges, so white inside the part stays). 15 are shown in their catalogues only mounted on a bike or on a poster, so the catalogue photo is kept as it is (JPEG, cropped to the part): cutting a dark part out of a busy photo without a segmentation model would be a guess. Red Rooster shows black, matte and polish of each exhaust: the card shows the black one when there is one. Pro-Spec Easy Brake has no picture (its catalogue page shows other, upcoming parts), so its tile shows a faint greyscale logo. The brands' permission to reuse their photos has not been confirmed with the distributors; the owner knows. An AI cut-out tool (rembg) could turn the 15 photos into cut-outs: not installed, ask first.

## Scope: Royal Enfield and universal only, for now
Matches the owner's rule for the 11 "coming soon" makes: other makes' products wait for those makes' catalogues. Left out of the data:
- Red Rooster: Triumph (Blaze), Bajaj Dominar (Altair), Xpulse (Polaris), Honda (Pegasus), Jawa/Yezdi (Celesta), KTM (Galactic), Yamaha (Luna).
- RLZ Carbon: about 75 pages for Kawasaki, BMW, Ducati, KTM/Husqvarna, Bajaj, Yamaha and Aprilia.
- Powertronic: the rows for every make except Royal Enfield.
To add them later, append rows in `server/accessories/index.ts`; no schema or page change.

## Corrections made while reading the catalogues (owner to confirm)
- Pro-Spec Easy Tags: its page lists three fits (Himalayan High, Himalayan Low Pre 2020, Interceptor). "High Way Footrest" is a separate mount sold in 22, 25 and 28 mm pipe sizes, so it is in the details line, not in the fits.
- The RLZ forged carbon "special edition" heat shields are named "Heat Shield, forged carbon" so they differ from the standard ones.
- Red Rooster: "Continental 650" and "GT650" are listed as **Continental GT 650**; "SUPER METEOR650" as Super Meteor 650.
- Red Rooster pairings (which exhaust fits which bike) were read from the rendered pages, because the PDF text order is scrambled.
- Powertronic rows split across a page break ("Classic 350 2021-" / "2025", "Meteor 350 2021-" / "2025") were rejoined as 2021-2025.

## Not done
- Not searchable, and not narrowed by the saved bike (it has no fitment data to narrow by).
- The Pro-Spec "Easy Crawl" is "joining the family soon" in its catalogue and is not listed.
