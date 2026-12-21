# 014: Real MRP from the distributor's price list

Date: 2026-12-21. Status: built on branch `performance-accessories`. Supersedes the "no prices at all" row of [005](005-order-requests.md) for parts the list covers; the order-request flow stays.

## Why
The owner supplied the distributor's price list (`PRICELIST.xlsx`, 14,801 rows: part number, description, MRP, HSN, GST%) and asked for the prices to be on the site, with a note that prices may vary, and no mistakes in the part numbers.

## Decisions
- **What shows:** the list's MRP (tax-inclusive by law; the sheet gives the GST rate beside it), as `₹490 MRP, incl. of all taxes`, on the product page and its mobile bar, on list rows and cards, and per line in the cart. No total, delivery fee or saving is shown. A part with no safe match shows nothing and keeps "Ask for price" / "No price yet".
- **The note:** "Prices may vary" on every page (top bar, footer), on the product page beside the price, and in the cart summary. Orders still go to the shop on WhatsApp, which confirms the real price and when it can ship.
- **Only when sure.** A price is published for a catalogue part only when all of these hold (`tools/import_pricelist.py`):
  1. the part number matches **exactly**, suffix and all (sheet column D). A different revision is never used (`586177/B` is not priced from `586177/A`);
  2. the sheet's own columns agree (D equals base in B plus `/` plus suffix in C);
  3. the sheet's description and the catalogue's name agree (character similarity at least 0.40);
  4. neither names the opposite side (LH against RH);
  5. the sizes written in the two names are not different numbers (M6 x 45 against M6 x 20).
- **Result of the 2026-12-21 import** (7,300 catalogue part numbers): 4,851 priced; 1,137 left out because the list has the number only under another revision suffix; 1,058 not in the list; 221 names disagree; 22 sizes disagree; 8 left and right disagree; 3 rows where the sheet contradicts itself. The conflicts were real: `592253/A` is a copper washer in the catalogue and a speedometer in the list; `143431` is a RH spacer in the catalogue and the list's LH spacer; `572019/B` is a 45 mm bolt against a 20 mm one.
- **Left out is not wrong.** Rule 3 is deliberately strict, so some correct matches are skipped (for example `110024`, "Piston C/W Rings" against "PISTON COMPLETE"). The importer writes every left-out part, with the reason and both names, to `PRICELIST-review.csv` next to the spreadsheet. A part number the owner checks by hand goes in `tools/pricelist_approved.txt` and is priced on the next import (it skips rules 3 to 5, never 1 or 2).
- **Where it lives:** `src/server/offers/pricelist-data.json` (generated, one line per part, paise) and `pricelist.ts` (`mrpFor`). The invented demo offers in `offers/index.ts` are untouched and still only show with `NEXT_PUBLIC_PRICES=on`.
- **Refresh:** `python tools/import_pricelist.py "<xlsx>"`, then run the tests. Prices are per unit, as the list gives them.

## Not done
- Cart total, delivery fee and the WhatsApp message carry no prices. The service kit and the drawing viewer's part sheet show none. `Product` structured data has no `offers`. Performance accessories are not in the list.
- The list has no date; `importedOn` in the data file is the day it was imported. The owner should confirm it is the current one.
- The list is MRP only. If the shop sells below MRP, that needs its own decision (a discount rule or a second column), not a change of label.
