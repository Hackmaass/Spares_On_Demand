# 03 — Part selection: from "my bike" to "the right part"

This is the product. Everything else (cart, payment, delivery) is a standard e-commerce problem; this part is not.

## 1. The goal

Every part a customer sees gets one of three labels: **Fits / Doesn't fit / Check** (fits only if a condition holds, e.g. "frame no. above X" or "dual-channel ABS only"). Wrong-part returns are the biggest cost in this business, and a correct "Fits" label is what earns trust.

## 2. Step 1: identify the bike (most precise first)

```mermaid
flowchart TD
    A[Customer lands] --> B{How do they identify the bike?}
    B -->|Number plate| C[Vahan API: plate to chassis no.]
    B -->|Chassis / VIN| D[VIN decoder]
    B -->|Pick manually| E[Model, Year, Variant, Colour]
    B -->|Skip| F[Browse or search with no bike]
    C --> D
    D --> G{Decoded fully?}
    G -->|Yes| H[Bike Configuration + VIN serial]
    G -->|Partly: model and year only| I[Ask 1-3 questions: ABS? Alloy or spoke? Colour?]
    E --> I
    I --> H
    H --> J[Saved to My Garage]
    F --> K[Results show Fits for which bikes per part]
```

### The manual picker, built for RE
Boodmo uses Maker → Model → Year → Modification. For RE, do this instead:

1. **Model**, shown as photo tiles, grouped by platform (people recognise their bike by sight more reliably than by name)
2. **Year**. If that model and year straddle a platform change (Classic 350 in 2021), ask one picture question: *"Does your bike show a gear-position indicator on the speedo?"* / *"Which engine side-cover?"*, with photos
3. **Variant questions, asked only when they change parts for this model:** ABS type, alloy or spoke, kick or ES, Tripper or not. Each question shows a photo. Skip any question whose answers all map to the same parts
4. **Colour / edition**, as swatches. Asked only when the user opens a cosmetic category (tank, panels, mudguards), not up front

Rule: **ask a question only if its answer changes the part list.** The question set is computed from the fitment data (any attribute that differs among the matching configs), not hard-coded.

### My Garage
- Several bikes per user; one is active
- Stores config + VIN (if known) + odometer (for the service kit) + nickname
- On Android later: same garage, synced

## 3. Step 2: find the part (four ways, all filtered by the active bike)

### A. Search box (most used)
- **Part number:** normalised (see doc 02 §4). Matches on base, offers the newest revision, and follows supersessions. Result: "575139/A is replaced by 575139/F. Fits your Interceptor 650 ✓"
- **Name:** synonyms and Hinglish matter: *tanki → fuel tank, silencer → muffler, clutch plate, mudguard/fender, indicator/blinker, horn, brake shoe, chain sprocket kit, kick rod, side box, crash guard*. Spelling tolerant
- **Name + bike in the query:** "classic 350 clutch plate" sets a temporary bike filter

### B. Category tree
Built around a rider's view of the bike rather than an engineering breakdown:
`Service parts · Engine · Clutch & gearbox · Fuel & air · Exhaust · Electricals & lighting · Brakes · Wheels & tyres · Suspension · Frame & body panels · Controls & cables · Chain & sprockets · Seats · Accessories (GMA) · Oils & care`

### C. Exploded diagrams (the "I don't know what it's called" path)
Same as oriparts, built in:
`Bike config → Group (Engine / Frame / Electrical / Brakes …) → Figure → diagram with numbered hotspots + table (No, Part no., Description, Qty, Price, Fits) → Add to cart`
- Click a hotspot → its row is highlighted → add to cart
- Figures carry their own conditions (e.g. "(ABS)", "(BS6)"). Figures that don't apply to the user's config are hidden
- "Qty" matters: 4 bolts, 2 washers. Pre-fill the quantity

### D. Service kit / packages
"Service kit for 10,000 km", "Chain & sprocket kit", "Brake overhaul (front)", "Clutch kit". Each package is a list of part *roles*, resolved to part numbers per config.

## 4. Step 3: show the part (product page)

Same as Boodmo §6, adapted:
- **Big fitment banner** for the active bike: ✅ *Fits your Classic 350 (J, 2023, dual-ABS, Halcyon Green)* / ❌ *Doesn't fit, see the right one →* / ⚠ *Fits only if frame no. > …, check your RC*
- Part number (base + revision), **Origin: Genuine RE / OEM-supplier / Aftermarket**
- Offers from several sellers. Default sort: fits + genuine + fastest + cheapest
- **Supersession chain** ("Replaces 575139/D, /E")
- **Alternatives:** genuine ↔ aftermarket equivalents
- **"Also bought / needed with":** gaskets, washers, circlips from the same diagram (the "you'll also need" from mechanics)
- Specs (dimensions, thread, material) when we have them
- Compatibility table: all configs it fits, grouped by platform → model → year → variant
- Where it sits: a thumbnail of its exploded diagram with the hotspot

## 5. The fitment engine (how "Fits" is computed)

What we know about a bike is often partial: the user skipped questions, the VIN decode is only `likely`, or colour hasn't been asked yet. So the engine works on a **set of candidate configurations**, not on a single one.

Inputs: `part_number`, `bike` = **candidates** (set of config ids; one if fully known, the whole model or all configs if the user skipped) + optional VIN serial + optional colour.

```
rows = Fitment rows for this part
     + rows of older revisions it supersedes, ONLY where supersession.backward_compatible = true

def fits(config):                       # one candidate config
    r = rows for config
    if none: NO
    if r.colour and bike.colour:      colour match ? YES : NO
    if r.colour and not bike.colour:  UNKNOWN("colour")
    if r.vin_range and bike.vin_serial: in range ? YES : NO
    if r.vin_range and not bike.vin_serial: UNKNOWN("frame no.")
    YES

results = { fits(c) for c in candidates }
all YES          → FITS
all NO           → DOESN'T FIT  (+ offer parts in the same role that do fit)
mixed            → CHECK, and the question to ask is the attribute that splits
                   the YES candidates from the NO ones (e.g. "ABS: single or dual?")
```

The same "attribute that splits the candidates" rule drives §2's *ask only what changes the parts*: the picker asks the question that splits the current candidate set across the parts the user is looking at. One mechanism covers skipped identification, a partial VIN decode, unanswered variant questions and colour asked late.

The "role" fallback: every part also has a **role** (e.g. `oil_filter`, `front_brake_pad_set`, `fuel_tank`). When a part doesn't fit, we show the parts with the same role that *do* fit the user's bike. This is how Boodmo's "Replacements" can be turned into "the right one for you".

## 6. Guard rails at checkout

- The cart shows the fitment status per line for the active bike. Block nothing; just warn on ❌ and ⚠
- On ⚠ lines: "Add your chassis no. to confirm" (one field, optional)
- Order notes store the bike config + VIN that the order was checked against, which is the evidence for return disputes
- "Fit guarantee": if we said **Fits** and it doesn't, we pay the return. This is a marketing claim backed by data quality, so launch it only after doc 04's quality checks are in place

## 7. Where the ideas came from

| Idea | Source |
|---|---|
| Plate/VIN → config, then ask only for what's missing | Boodmo plate search plus the RE platform-overlap problem |
| Question only if it changes the parts | Our own; avoids Boodmo's 80-modification dropdowns |
| Diagram path inside the store | oriparts, built in |
| Role fallback | Boodmo "Replacements", made specific to the user's bike |
| Colour as fitment | RE-specific |
