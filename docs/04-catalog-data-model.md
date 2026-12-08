# 04 — Catalogue data model and how we fill it

The catalogue is the moat. Code is easy to copy; ten thousand checked fitment rows are not.

## 1. Entities

```mermaid
erDiagram
    PLATFORM ||--o{ MODEL : has
    MODEL ||--o{ BIKE_CONFIG : has
    BIKE_CONFIG ||--o{ COLOUR : "offered in"
    COLOUR |o--o{ FITMENT : "restricts"
    COLOUR |o--o{ GARAGE_BIKE : "painted"
    BIKE_CONFIG ||--o{ FITMENT : "fits"
    PART ||--o{ FITMENT : "fits"
    PART ||--o{ SUPERSESSION : "old/new"
    PART }o--|| PART_ROLE : "is a"
    PART ||--o{ CROSS_REF : "equivalent"
    PART ||--o{ KIT_ITEM : "contains"
    FIGURE ||--o{ FIGURE_ITEM : "callouts"
    FIGURE_ITEM }o--|| PART : "points to"
    FIGURE }o--o{ BIKE_CONFIG : "applies to"
    PART ||--o{ OFFER : "sold as"
    SELLER ||--o{ OFFER : "lists"
    USER ||--o{ GARAGE_BIKE : owns
    GARAGE_BIKE }o--|| BIKE_CONFIG : "is"
    VIN_PATTERN }o--|| BIKE_CONFIG : "decodes to"
```

| Entity | Key fields | Notes |
|---|---|---|
| **Platform** | name (UCE, J, 650-Twin, Sherpa-450…), engine cc | Top of the tree |
| **Model** | name, platform, years, photo | "Classic 350 (J)" and "Classic 350 (UCE)" are **two models** |
| **BikeConfig** | model, year_from/to, emission, fuel_sys, abs, wheels, start, cluster, edition | Our "modification". One row per *parts-relevant* combination, not per colour |
| **Colour** | config, edition, name, swatch | Kept apart so configs don't multiply by colour |
| **VinPattern** | wmi, vds (pos 4–8), year char, plant char → config_id (+ confidence) | Built up as VINs come in (§4) |
| **Part** | base_no, revision, name, role, origin (genuine / OEM-supplier / aftermarket), brand, specs (JSON), images | Product page = Part |
| **PartRole** | e.g. `oil_filter`, `fuel_tank`, `front_brake_pad_set` | Category tree, role fallback, service kits |
| **Fitment** | part, config, colour?, vin_serial_from/to?, engine_no_from/to?, qty, note, **source**, **verified_by/at** | *The* table. Every row says where it came from |
| **Supersession** | old_part → new_part, backward_compatible bool | A → B → … chains |
| **CrossRef** | part ↔ part, type (exact / functional), source | Genuine ↔ aftermarket |
| **KitItem** | kit_part → part, qty | Kits and service packages |
| **Figure** | group, title, image, applies_to (configs), conditions | Exploded diagram |
| **FigureItem** | figure, callout_no, part, qty, hotspot x/y | Diagram ↔ part |
| **Seller / Offer** | seller; offer = part, price, MRP, stock, dispatch_days, condition (new), GST | Sellers can only make offers on existing Parts |
| **User / GarageBike** | config, colour, VIN?, reg_no?, odometer | Personal data: see §5 |

The table to protect is **Fitment**. Everything else either feeds it or reads from it.

## 2. Where the data comes from, in order of trust

| Source | Gives | Trust | Note |
|---|---|---|---|
| **RE illustrated parts catalogues** (per-model PDFs; also inside distributor/dealer systems) | Figures, callouts, part numbers, qty, frame-no. breakpoints | Highest | ⚠ RE copyright on the diagrams. Plan: **redraw our own diagrams** and keep only the *facts* (numbers, fitment), or license from RE. Legal advice needed before launch |
| **Distributors / dealers (our sellers)** | Live part numbers, supersessions, stock, prices, local knowledge | High | Onboard 2–3 large distributors as data partners first |
| **Owner's manuals** (public on royalenfield.com) | Service schedule, oil grade/qty, consumables | High | For service kits |
| **Aftermarket brand catalogues** (Rolon, Uno Minda, Lumax, Gabriel, NGK…) | Brand part no. → RE application | Medium | Brands publish application lists; they're often loose about variants |
| **Teardown / workshop measurement** | Dimensions that prove two parts are the same | High but slow | Measure only the top-selling parts |
| **Customer feedback** ("it fit" / "it didn't") | Confirms or refutes rows | Grows over time | Every return with reason "didn't fit" opens a review of that fitment row |

## 3. Data pipeline (people plus tools, not "scrape everything")

1. **Seed the vehicle tree by hand**: platforms → models → configs. About 30 models and a few hundred configs. A week of careful work, checked by a mechanic
2. **Enter catalogues one figure at a time** with an internal tool: upload the diagram, place hotspots, type or OCR the table, map it to configs. OCR from the PDFs speeds this up, and a person checks every row
3. **Start with what sells:** service parts, brakes, clutch, chain/sprocket, cables, lighting, levers/mirrors, filters. That's about **80% of orders from about 5% of parts**. Body panels (colour) come second, engine internals third
4. **Two-person rule for fitment rows** while the data is small: one enters, another approves
5. Every row records `source` + `verified_by`, so a bad source can be pulled out wholesale

## 4. Building the VIN decoder (RE publishes no VDS table)

- Start from the VINs we can find: our own team's bikes, sellers' stock, workshop partners, decoder sites (seed prefixes in doc 02 §3a)
- Each confirmed (VIN, actual bike) pair adds or confirms a `VinPattern` row
- **Confidence levels:** `exact` (pattern seen 3+ times, all the same config) / `likely` (fewer sightings) / `unknown` → fall back to the manual picker. Whenever a user also picks their variant manually, that is a free labelled example
- Store the serial (pos 12–17) to resolve frame-no. breakpoints

## 5. Rules that must not be broken

- **Sellers never edit the catalogue.** They can *suggest* a new part or fitment; the catalogue team approves it
- **Genuine vs aftermarket is never ambiguous.** The "Genuine RE" badge needs seller proof (a distributor invoice from RE) and spot checks. Duplicate "genuine" parts are the biggest fraud risk in this market
- **No real VIN or plate data in logs or URLs.** Under the DPDP Act, ask for consent and store the minimum. Reg-no. lookups go through the backend only
