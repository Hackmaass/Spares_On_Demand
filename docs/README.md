# Spares on Demand: planning docs

A spares marketplace, Royal Enfield first (more makes as their catalogues arrive, decision 011). Web first, Android later. The model is Boodmo's catalogue-led marketplace, deepened one make at a time.

| Doc | What it covers |
|---|---|
| [01 — Boodmo teardown](01-boodmo-teardown.md) | How Boodmo and its OEM catalogue (oriparts) work, screen by screen, and what we copy or change |
| [02 — Royal Enfield domain](02-royal-enfield-domain.md) | Platforms, the variant attributes that change parts, VIN/plate/engine-no. identification, part number format, sales channel |
| [03 — Part selection flow](03-part-selection-flow.md) | **The core.** Bike identification → four ways to find a part → product page → fitment engine |
| [04 — Catalogue data model](04-catalog-data-model.md) | Entities, data sources ranked by trust, data pipeline, VIN decoder build-up |
| [05 — Marketplace, MVP, roadmap](05-marketplace-mvp-roadmap.md) | Users, business model, MVP in/out, phases, open questions |
| **[dev/ — Development docs](dev/README.md)** | Build specs: UX rules, routes, page specs, business logic, schema, API, solo-run architecture, testing, build plan, operations |
| [06 — Distributor kickoff](06-distributor-kickoff.md) | **Next step.** What data and answers to get from our RE distributor contacts |
| [07 — Catalogue buying journey](07-catalogue-buying-journey.md) | How a buyer works through an RE parts catalogue (Thunderbird book) to an order; the choice points the book forces |

## The five ideas that matter

1. **Part number = product.** Sellers attach offers; they never create listings. (Boodmo)
2. **Fitment unit = Bike Configuration**: platform + model + year range + the variant attributes that change parts (emission, ABS, wheels, start, fuel system). Colour is kept apart but still counts.
3. **Identify the bike by VIN/plate, not by year.** The RE platform overlap (e.g. a 2021 Classic 350 can be UCE or J) makes year dropdowns unreliable.
4. **Ask only the questions that change the part list**, computed from the data.
5. **The catalogue is the moat.** Build the data before the UI, start with the top-selling parts, and record a source and a checker on every fitment row.
