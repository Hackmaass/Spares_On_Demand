# 06 — Distributor kickoff: what to ask your contacts for

Your RE distributor/dealer contacts are two things at once:
1. **First sellers:** they hold genuine stock and RE invoices (which is the proof behind the "Genuine RE" badge)
2. **The data source:** they work daily with RE's own parts catalogue and part master. That data is Phase 0 of the roadmap

Take this list to the first meetings. Items are in priority order; even the first three unblock most of the plan.

## 1. Data to request

| # | Ask | Why we need it | Format that's fine |
|---|---|---|---|
| 1 | **Sales history: top-moving parts, last 12–24 months**, with the model each was sold for | Settles **UCE vs newer platforms first** (doc 05, Q0) and gives the list of parts to put in the catalogue first | Excel/CSV export from their billing/DMS. Part no., description, qty, value, model if recorded |
| 2 | **Part master / price list**: all part numbers they stock with description and MRP | Seed for the `Part` table, revisions (`/A…/F`) and pricing | RE price list file, DMS export |
| 3 | **Access to RE's parts catalogue** for the MVP models: how they look up "which part for which bike" today | Source for fitment, diagram callouts and frame-no. breakpoints | Ask to *see* it first: is it an RE portal/EPC login, PDFs, or printed books? Don't copy anything until we have legal advice (doc 04 §2) |
| 4 | **Supersession info**: how they learn that `/D` is replaced by `/E`, and whether the old one is still usable | Supersession table + `backward_compatible` flag | Circulars, bulletins, the DMS "replaced by" field |
| 5 | **VIN + actual-bike pairs**: 50–100 chassis numbers from job cards/invoices with the exact model, variant and colour | Seeds the VIN decoder (doc 04 §4) | Spreadsheet: chassis no., engine no., model, variant, colour, year. **Ask for anonymised data**: no owner names or phone numbers |
| 6 | **The "wrong part" stories**: which parts get confused most often between models or years | Our first fitment test cases and the "Check" questions | A 30-minute conversation with their counter staff or a senior mechanic |
| 7 | **Stock and dispatch reality**: how many SKUs they hold, typical dispatch time, whether they ship pan-India | Offer data, delivery promises | Conversation |

## 2. Questions to settle with them (the commercial side)

- Commission they would accept per order, or would they prefer to sell to us at a margin (then we'd hold stock)?
- Can they ship across India themselves, or do we arrange pickup through a shipping aggregator?
- Are they allowed by RE to sell online or outside their territory? **Check their dealer/distributor agreement.** Some brands restrict this, and it is the biggest commercial risk to the plan
- Returns: who pays when a part doesn't fit, and who pays when the customer simply changed their mind?
- GST invoicing: they invoice the customer directly (pure marketplace) or invoice us?

## 3. What we give them

- Demand from outside their area, with no listing work: they upload a stock and price sheet, and we match it to our catalogue
- A clear dispute rule: if our catalogue said **Fits** and the part didn't fit, the cost is ours, not theirs
- Later: a seller portal with orders, payouts and stock sync

## 4. Data handling

- VINs, engine numbers and invoice data are personal data under the DPDP Act. Take only anonymised rows, keep them out of shared drives and chat, and delete what we don't need after seeding
- Put the data sharing in writing: a short data-sharing / NDA note before they send files

## 5. After the first meetings

With items 1–3 we can:
1. Pick the MVP platforms from real sales data and update doc 05
2. Build the first ~1,500-part catalogue for the parts that sell
3. Run the Phase 0 test: a mechanic checks 50 random (bike, part) pairs
