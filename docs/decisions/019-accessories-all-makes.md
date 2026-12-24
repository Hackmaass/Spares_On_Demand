# 019: Performance accessories for every make, with a page each

Date: 2026-12-24. Status: built, not deployed. Supersedes the scope section of [012](012-performance-accessories.md) ("Royal Enfield and universal only") and its brand-by-brand page. The no-prices rule and the picture rule of 012 stand.

## Decision (owner)
The shop is not a Royal Enfield-only brand: accessories may be listed and pictured for any make of motorcycle. Every accessory has a write-up, and a picture wherever its catalogue has one (all but Pro-Spec Easy Brake). This covers accessories only; the parts books and "coming soon" makes ([011](011-multi-make.md)) are unchanged.

## What is listed
412 products from six brands: CRANK1 279 (new: brake pads, chains, sprockets, fork and dust seals, oil filters, batteries, a charger), RLZ Carbon 87, Red Rooster 32, Mototredz 7, Pro-Spec 6, Powertronic 1 (136 bikes).

- **One product per part number**, with its bikes as a list. The catalogues print one row per bike, so the same pad appears many times. Chains are one product per pitch, with the number of links on each bike's line.
- **By type, then by bike.** Ten product types; a finder by make, model and type. A model matches in any word order ("Duke 390", "390 Duke") and with or without spaces ("zx10r", "CB 350") and all its words must belong to one listed bike. Universal products show for every bike, last.
- **A page per product** (`/accessories/[id]`): picture, part number, write-up, specifications, bikes grouped by make, products for the same bikes, Ask for price.
- Still static typed data in `server/accessories`. Not in the database, and the fitment engine does not see it: every page says the bikes are the catalogue's and that we can't check them.

## Rules for the write-ups
Only what the brand's catalogue says, credited to the brand where it is a claim, plus plain facts about what a part does. No power or sound claims for exhausts (the catalogue makes none). Left out:
- CRANK1 charger: input voltage (200-250 V and 100-125 V on one page, 100-120 V on two) and number of stages (8 or 3). **Confirm the voltage before selling it in India.**
- CRANK1 sodium batteries: cycle life (80,000 or 2,000+), lifespan (10 or 5 years) and lowest temperature (-25 or -20 °C).
- "100% accurate fitment", "exceeds OEM" and similar lines.

## Pictures
All from the brands' catalogues (`tools/import_accessory_images.py`). Every pad has its own pack shot, checked against the code printed on it. Chains, sprockets, seals, oil filters and four of the five sodium batteries share a picture of their range, because the catalogues have no other, and their pages say so. Pro-Spec Easy Brake still has none. No picture is generated or altered beyond cropping and removing a plain background. The brands' permission to reuse their pictures is still not confirmed (see 012).

## For the owner to confirm
- Carbon pads, page 38, Street Triple 765S: the table prints CFB622, the pack above it CFB662. The table is kept.
- RLZ repeats its 2020-2022 S 1000 RR parts under newer years and the S 1000 R. They are listed for the captioned years, with a note to ask.
- The CRANK1 catalogues print prices. They are not shown or stored.

## Limits
- About 34 MB of pictures sit in the repository. Move them to storage if the list grows several times over.
- The finder reads the whole list on each request, which is fast at this size.
- The saved bike does not fill the finder in.
