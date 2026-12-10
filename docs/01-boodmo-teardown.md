# 01 — Boodmo teardown: how they actually work

Observed on boodmo.com and oriparts.com (their OEM-catalogue partner) on 2026-12-07. Things not seen first-hand are marked **(inferred)**: the number-plate lookup, My Garage and Check Compatibility need sign-in or a real plate, and the Service Kit modal didn't open.
Boodmo sells **cars only**. There are no two-wheelers and no Royal Enfield (RE) on it, so nobody fills this gap at Boodmo's level.

## 1. The core idea in one line

**A product is a part number, not a listing.** Boodmo owns the catalogue: one page per part number, with a fitment table and cross-references. Sellers only attach **offers** (price, stock, dispatch time) to part numbers that already exist. That single choice is what makes "will this fit my car?" answerable.

## 2. The customer's ways in (entry points)

| Entry | What happens |
|---|---|
| **Number plate** ("Search by number plate: IND ____") | Registration → vehicle → straight to that vehicle's catalogue |
| **Maker → Model line → Year → Modification** | Four dropdowns that narrow the choice step by step |
| **Free-text search** | Accepts part names *and* part numbers (placeholder examples: `Oil Filter`, `EK4508`, `Maruti Alto Oil Filter`). Part-number search ignores case (`/search/16510m73070/`) and also returns variants that carry a suffix (`16510…0(FRE…`), each labelled "OEM (genuine)" |
| **Category browse** | Maintenance Service Parts, Filters, Lighting… narrowed by vehicle if one is chosen |
| **My Garage** | Saved vehicles; every later page is filtered for them |
| **OEM Catalogue** (oriparts) | Exploded diagrams → part number → back to Boodmo |

## 3. The vehicle tree (this is their "spec sheet")

```
Maker (MARUTI)
 └─ Model line (800)                              production window 12.1983 – 01.2014
     └─ Generation / Type (800 2ND GEN TYPE 3)
         └─ Modification (0.8L MPI STD MT / Petrol / BS3)   04.2005 – 01.2014
```

**The modification is the unit of fitment.** Its spec sheet, shown on the vehicle page:

- Engine type (Petrol), **engine code (F8B)**, litres, power (37 hp / 28 kW), cc (796)
- Transmission (MT/AT)
- **Emission norm (BS1 … BS6.2)**, which in India is a real parts boundary
- Production date range
- On the OEM side also: **chassis type (SB308)**, body type, region (INDIA), "TYPE 3"

The modification label packs the things that change parts into one string: `engine + trim + gearbox / fuel / power / emission`. One model line can have 80+ modifications (Alto has about that many).

URL pattern: `/vehicles/{maker-id}/{model-id}/{modification-id}/`. Every category page is also scoped by modification: `/catalog/{category-id}/{modification-id}/`, giving thousands of SEO landing pages ("Oil Filter for MARUTI 800 0.8L MPI STD MT").

## 4. Vehicle page

- Spec sheet (above)
- **"Open Service Kit"**: a button on every vehicle page; the listing also says "Service Kit for 800 0.8L MPI STD MT Petrol: OEM, Aftermarket". Contents (oil filter, air filter, plugs, oil…) **(inferred)**
- **"View OEM Catalog"**: deep link into the exploded diagrams for that exact modification
- Category tree, already filtered

## 5. Category / listing page

- Breadcrumb carries the vehicle: `MARUTI › 800 › 0.8L MPI STD MT › Maintenance › Filter › Oil Filter`
- The vehicle picker stays on the page and can be changed or reset
- Filters: **Origin (OEM vs Aftermarket, with counts: 98 / 10)**, **Fulfilled by boodmo**, **Free delivery**, **Brand**, **Price**
- Sort: Best match, price ↑↓
- Card: name, price, MRP and discount, brand, **part number partly masked** (`165...070`), dispatch time, fulfilment badge

Masking the part number on cards stops competitors and buyers from simply copying numbers to shop elsewhere.

## 6. Product (part) page: the most important screen

Seen for OEM oil filter `165…070` (Maruti Suzuki):

1. Title, brand, images, **Part Number**, **Origin: OEM / Aftermarket**, **Class** (Oil Filter)
2. Best offer (buy box): price, MRP, "incl. taxes", stock count, **dispatch within N days**, seller name and rating, "Fulfilled by"
3. **Pincode** check for delivery ETA
4. **Check Compatibility**: tells you whether it fits *your* garage vehicle
5. **View price history**
6. **Replacements from ₹96**, split into
   - *OEM replacement parts*: superseded or alternative OEM numbers
   - *Aftermarket replacement parts*: Bosch / Purolator / Mahle… equivalents
7. **Features & specification**: measured attributes (outer Ø 69.5 mm, thread 3/4"-16 UNF, seal Ø 62.9, height 66.5, valve type…). These are the raw data behind cross-referencing.
8. **Compatibility table**: every modification it fits (45 for this part), with model, years, engine, hp, fuel, **engine code**, each with a "Choose" button
9. **All offers**: "Offers provided by 30 sellers" with seller, rating, stock, price, dispatch time
10. Trust: **10-day assured return if it doesn't fit**, GST invoice

## 7. The OEM catalogue (oriparts.com): the exploded-diagram flow

```
Maker → Model/Generation (800 2ND GEN 2005-2014)
 → Modification (5DR 0.8L MPI STD MT PETROL 04.2005-01.2014)
     header: Region INDIA · Engine F8B (BS3) · Chassis SB308 · Hatchback · TYPE 3
 → Group (Body | Electrical | Engine | LPG | Suspension & Brakes | Transmission)
 → Figure ("ENGINE MOUNTING (MT) (FIG5)")
 → Diagram with numbered callouts 1…35  +  table:
      Fig No | Part No | Description | Qty
      1      | 116…30  | MOUNTING, ENGINE FRONT | 1
      6      | 015…03  | BOLT                   | 4
 → click a part number → boodmo.com/search/{pn}/  or  /catalog/part-…/
```

This is how a mechanic thinks: "the thing next to the thing", found visually, without knowing its name. The text catalogue serves people who know the part's name; the diagram serves people who don't.

### Observed 2026-12-10: from a product page to the section table

Seen on one car part, with Boodmo signed in and oriparts signed out.

- **Entry:** "View OEM Catalog" sits under the Part Number | Origin | Class grid and opens oriparts. When the part fits several cars, oriparts first asks you to choose one.
- **Arrival:** it opens the figure that holds the part, with that part's row filled and its number marked on the drawing.
- **Header above the drawing:** breadcrumb (maker → model → modification → group → figure), figure and car name, then region, production years, engine and chassis type.
- **Table:** Fig No | Part No (masked) with a reveal icon and **Buy** | Description | Qty.
- **Selecting:** clicking a row or a number on the drawing selects it (one at a time) and updates the URL. Hovering a row marks its number without changing the selection.
- **Part numbers:** the reveal icon asks you to sign in to oriparts.
- **Buy:** opens that part's Boodmo product page in a new tab.
- **After "Add to cart":** the page jumps to the cart. Neither the table nor the product page changes; only the header cart count does. The signed-in oriparts view was not checked.

Figure names include variant markers in brackets: `(MT)`, `(MPFI)`, `(2V)`, `MUFFLER, BS3 W/ MANIVERTOR`. So **variant conditions live on the figure, not only on the vehicle.**

## 8. Business model, as stated on the site

- Marketplace since 2015. Sellers are responsible for offer terms and for parts being genuine; **Boodmo is responsible for product descriptions** (it owns the catalogue).
- Offer ranking does not favour any seller, and parts are sorted by manufacturer data.
- "Fulfilled by boodmo" is their own warehouse tier, the equivalent of Amazon FBA.
- Content and SEO: troubleshooting articles ("Bad alternator vs bad battery") that link into categories.
- Testimonials point at workshops as heavy users ("I order for my workshop"), so B2B mechanics are a real segment.

## 9. What to copy, what to change for RE

| Boodmo | For us |
|---|---|
| Part number = product, sellers attach offers | **Copy exactly** |
| Modification as the unit of fitment | Copy, but RE's unit is **Model + platform/engine + emission norm + variant features + colour** (see doc 02) |
| Number-plate lookup | Copy: plate → chassis no. → decode |
| Year dropdown | Weak for RE: a 2021 Classic 350 can be UCE *or* J-series. Need **VIN/chassis-number decode and frame-number breakpoints** |
| OEM diagrams on a separate site | **Build in.** One brand means we can afford to own the diagrams (see doc 04 for the legal point) |
| Generic aftermarket brands | RE-specific: Rolon, Uno Minda, Lumax, Endurance, Gabriel, NGK/Bosch, Bybre, plus *RE-style accessories* |
| Colour not a dimension (cars) | **Colour is critical**: tanks, side panels and mudguards have colour-specific part numbers |
| Service kit | Copy, keyed to RE's service schedule (km/months) |
