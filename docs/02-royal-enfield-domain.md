# 02 — Royal Enfield domain: what decides which part fits

> Marked **[verify]** = from secondary sources or memory. Confirm it against RE parts catalogues or a distributor before it goes into the live fitment data.

## 1. Platforms, the top level of the fitment tree

Within one platform, parts swap far more often than across platforms. Across platforms almost nothing swaps, even when two bikes share a name.

| Platform (engine family) | Engine | Models | Era [verify] |
|---|---|---|---|
| **Cast-Iron (CI)** | 350/500 pushrod, separate gearbox | Bullet 350/500 Standard, Machismo, Electra | up to ~2008 |
| **AVL / Lean-Burn** | 350/500 alloy (LB) | Electra/Thunderbird/Bullet 500 | ~2002–2008 |
| **UCE** (Unit Construction Engine) | 346 cc / 499 cc, carb → EFI | Classic 350/500, Bullet 350/500 (Std, ES), Thunderbird 350/500, Thunderbird X, Bullet Trials, Continental GT 535 | ~2008–2021 |
| **LS410** | 411 cc | Himalayan (411), Scram 411 | 2016–2024 |
| **J-series** | 349 cc, counterbalanced | Meteor 350, Classic 350 (Reborn), Hunter 350, Bullet 350 (new), Goan Classic 350 | 2020 → |
| **650 Twin** | 648 cc parallel twin | Interceptor 650, Continental GT 650, Super Meteor 650, Shotgun 650, Bear 650, Classic 650, Bullet 650 | 2018 → |
| **Sherpa 450** | 452 cc liquid-cooled | Himalayan 450, Guerrilla 450 | 2023 → |
| **LS440** (LS410 bored out?) [verify] | 443 cc | Scram 440, Himalayan 440 [verify] | 2025 → |
| **Himalayan 750** | 750 | Himalayan 750 | new [verify] |
| **Electric (Flying Flea)** | EV | C6 | 2026 → keep out of v1 |

The current India lineup (from royalenfield.com, 2026-12-07): Himalayan 750, Himalayan 440, Bullet 650, Hunter 350, Classic 650, Scram 440, Goan Classic 350, Bear 650, Classic 350, Guerrilla 450, Shotgun 650, Himalayan 450, Bullet 350, Super Meteor 650, Meteor 350, Interceptor 650, Continental GT 650.

**The killer trap:** "Classic 350, 2021" can be a late **UCE** or an early **J-series** bike. Model and year alone are not enough. This is the single best argument for chassis-number or registration lookup over dropdowns.

## 2. Inside a platform, what splits fitment

These become **variant attributes** on our "Bike Configuration" (the equivalent of Boodmo's modification):

| Attribute | Values | Parts affected |
|---|---|---|
| Emission norm | BS3 / BS4 / BS6 / BS6.2 (OBD2) | Exhaust, catalytic converter, ECU, sensors, fuel system, air box. BS6 models often have **different part numbers for the same function** |
| Fuel system | Carburettor / EFI | Carb vs throttle body, fuel pump, tank internals |
| ABS | None / single-channel / dual-channel | Brake lines, rotors with tone ring, sensors, master cylinder |
| Rear brake | Drum / disc | Whole rear brake set, hub, rear wheel |
| Wheels | Spoke (tube) / alloy (tubeless) | Rims, tubes, spokes, hubs, tyres |
| Start | Kick / ES / kick + ES | Starter motor, relay, kick parts |
| Instruments | Analogue / semi-digital / Tripper navigation | Cluster, wiring harness |
| Trim / edition | Redditch, Halcyon, Signals, Dark, Chrome, Stealth, Desert Storm… | Mostly cosmetic: tanks, badges, panels, seats, mirrors |
| **Colour** | Per edition | **Tank, side panels, mudguards, headlamp nacelle, badges**: part numbers are colour-specific |
| Market | India / export (EU, US, UK) | Lighting, mirrors, ECU maps, number-plate holders. Ignore export in v1 |

**Colour is a fitment dimension, not a product option.** A "Classic 350 Signals Marsh Grey fuel tank" is a different part number from the "Halcyon Green" one. Boodmo never has to deal with this.

## 3. Identifying the exact bike

### 3a. VIN / chassis number (17 chars, ISO 3779)
`ME3 · xxxxx · c · Y · P · nnnnnn`

| Pos | Meaning |
|---|---|
| 1–3 | WMI **`ME3`** = India · Eicher (Royal Enfield) · motorcycle |
| 4–8 | VDS: model / engine / variant code. **RE-specific, not published.** We have to build the decode table ourselves from known VINs [verify] |
| 9 | Check digit |
| 10 | **Model year** (… N=2022, P=2023, R=2024, S=2025, T=2026 per ISO table) [verify RE follows it] |
| 11 | **Plant** (e.g. `V` = Vallam, Tamil Nadu; Oragadam and older Tiruvottiyur codes to collect) [verify] |
| 12–17 | Sequential serial: used for **production breakpoints** |

Sample VIN prefixes seen on decoder sites, useful seeds for the decode table: `ME3FSV27…` (Bullet 2018), `ME3FPN47…` (Interceptor 650 2022/23), `ME3FSM24…` (Himalayan 2022), `ME3GEM24…` (Himalayan 2023), `ME3FDP20…` (Meteor 2022), `ME3FAP20…`.

### 3b. Engine number
Stamped on the crankcase. Its prefix identifies the engine family (UCE vs J etc.). This is a second check when the VIN prefix is unknown to us.

### 3c. Registration number (number plate)
Third-party Vahan-data APIs (KYC/vehicle-verification vendors) return maker, model, **chassis number** (often partly masked), engine number, registration date and fuel type. Pipeline: **plate → chassis no. → our VIN decoder → Bike Configuration**. It costs a little per lookup, so cache the result in the user's garage.
⚠ DPDP Act 2023: get the user's consent, store only what we need, and never show other people's data.

### 3d. Production breakpoints
Parts catalogues say things like *"up to frame no. X"* / *"from engine no. Y"* when a part changes in the middle of a model year. So a fitment row can carry an optional **VIN serial range** (and/or engine number range). With no VIN, we show both parts and ask the user to check.

## 4. RE part numbers

From a vendor blog [verify against RE catalogues]:

- Format **`<base>/<revision letter>`**, e.g. `575139/F` (650-twin oil filter). `/A` is the original, `/B`, `/C`… are later revisions. Usually backward compatible, but **not always**.
- Older UCE/BS3/BS4 parts use plain 6–7 digit numbers: `570435/B`, `1010093/C`, `591011/E`.
- Newer parts carry letter prefixes. The vendor's reading: `RAN` lighting/electrical assemblies (`RAN00033/B`), `RAB` brakes (`RAB00076/A`, 320 mm disc, 650), `RAP` locks, `RAK` fuel, `RAL` switch modules, `RAC` controls, `RLX` accessories, `RLY` air filters (Sherpa 450: `RLY00037/D`), `KAA`/`KAR` kits.
- J-series Classic 350 air filter: `1570250/D`.

**Design consequences**
- Store `base` and `revision` separately. Search on `base` and show the newest revision first.
- Model **supersession** explicitly (`A → B → … → F`), with a flag for whether it is backward compatible. Do not assume it is.
- Normalise input: `575139F`, `575139-F`, `575139 / f` should all match.
- Kits (`KAA…`, `KAR…`) contain other part numbers. Model them as a bill of materials (BOM) so that "buy the kit or buy the pieces" works.

## 5. RE's sales channel (who our sellers are)

- RE sells genuine spares through **authorised dealers/service centres** and a published **Genuine Parts Distributors** network ("Locate Genuine Parts Distributors" on royalenfield.com). These distributors are our first-wave sellers of genuine parts.
- RE pushes "Essentials" (care products) and its own oils and lubes through the same channel.
- RE's own site sells apparel and accessories (GMA = Genuine Motorcycle Accessories, with a yearly catalogue PDF). Accessories are a separate, high-margin category: crash guards, panniers, seats, touring kits.
- Aftermarket brands common on RE: Rolon (chain/sprocket), Uno Minda, Lumax, Endurance and Gabriel (suspension), NGK/Bosch/Champion (plugs), Bybre (brakes), Varroc. There is also a large *grey/duplicate* market, which is the main fraud risk (see doc 05).

## 6. Periodic service (Service Kit)

RE service schedule: first service ~500 km, then every 5,000 km or 6 months, varying by platform [verify per model from owner's manuals, which are on royalenfield.com].
Kit lines per config: engine oil (grade and quantity per platform), oil filter, air filter, spark plug, drain-plug washer, chain lube/kit, brake pads/shoes when due. That gives **"Service Kit for my bike at 15,000 km"** as one click.

## Sources

- Royal Enfield India, Genuine Spares & Essentials (lineup, distributor network): https://www.royalenfield.com/in/en/spares-and-essentials/
- RE GMA accessories catalogue 2026 (PDF): https://www.royalenfield.com/content/dam/open-pdf/royal-enfield-gma-catalogue-english-uk-2026.pdf
- Part-number format (vendor blog, unverified): https://underthehood.co.in/blogs/news/royal-enfield-part-numbers-explained-complete-decoding-guide-2026-how-to-read-oem-part-codes
- VIN structure (third-party decoders): https://www.bumper.com/vin-decoder/motorcycle/royal-enfield · https://vindecoder.eu/royal-enfield · https://vininspect.com/vin/royal-enfield/int-650/2023/me3fpn474pk
- NHTSA manufacturer record for RE: https://vpic.nhtsa.dot.gov/mid/manufacturer/details/11422
- UCE vs J-series parts differences (retailer guides, forum): https://underthehood.co.in/blogs/news/best-service-kit-for-royal-enfield-classic-350-in-2025-complete-buying-guide-maintenance-schedule · https://www.team-bhp.com/forum/motorbikes/55625-royal-enfield-queries-223.html
- Third-party RE parts fiche (example of a model-code / part-number finder): https://shop.ironcitymotorcycles.co.uk/pages/royal-enfield-parts-finder
