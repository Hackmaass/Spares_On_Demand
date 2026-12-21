# 012: Performance accessories category

Date: 2026-12-21. Design: `docs/superpowers/specs/2026-12-21-performance-accessories-design.md`.

## Decision
A 13th category, **Performance accessories**, lists third-party products from five brand catalogues the owner supplied: Red Rooster Performance (exhausts), RLZ Carbon (carbon fibre), Powertronic (PowerTRONIC plug-in ECU by Race Dynamics), Pro-Spec and Mototredz. 50 products today.

- Data is a typed list in `apps/web/src/server/accessories` (not parts-book data, not in the database). The category page `/c/performance-accessories` renders it by brand; the fitment engine and `src/server/fitment` are untouched.
- Each card shows the **fits lines as the catalogue states them**. Where a catalogue does not name the bikes the card says so and asks the buyer to ask us. The page says fit is not checked against the buyer's bike.
- **No prices.** The catalogues print MRPs (Mototredz) and a price table (Powertronic); none is shown or stored (rule 7, decision 005). **Ask for price** opens a prefilled WhatsApp message to the shop number with the product name only.
- **No brand pictures** until each brand gives permission (the owner's answer was needed; none was on file).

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
