# 05 — Marketplace model, MVP scope, roadmap

## 1. Who uses it

| User | Wants | How they find parts |
|---|---|---|
| **Rider (DIY / owner)** | Right part, genuine, fair price, delivered | Plate/VIN → search or service kit |
| **Mechanic / independent workshop** | Many bikes, fast, credit, bulk | Part number search, diagrams, reorder. Boodmo testimonials show workshops are big buyers |
| **Seller (RE distributor / dealer / aftermarket shop)** | Demand they can't reach locally | Seller portal: attach offers, manage stock and price, ship |
| **Our catalogue team** | Correct fitment | Internal admin: vehicle tree, figures, fitment, VIN patterns |

## 2. Business model (copied from Boodmo)

- **Marketplace:** sellers own stock; we own the catalogue, the customer and the checkout
- Revenue: commission per order (category-based), delivery fees, later "Fulfilled by us" (our warehouse holds the top sellers' fast movers)
- Trust: fitment label, 7–10-day return if it doesn't fit, GST invoice, genuine-part proof per seller
- Offer ranking: fits → genuine → seller rating → dispatch time → price. Ranking rules are public, as at Boodmo

## 3. MVP: the smallest version that tests the idea

**In**
- Platforms: **J-series 350 + 650 Twin + Sherpa 450** *as a working assumption*. The case for them is cleaner, more uniform parts data and current production. The case against: bikes still under warranty (2021 on) mostly get serviced at RE dealers with genuine parts, since RE ties warranty cover to that. The out-of-warranty **UCE** bikes (~2009–2021, the largest number on the road) may be the real DIY and independent-mechanic market. **This is open question #1 (§6); settle it before Phase 0**
- Bike identification: manual picker with the "only ask what changes parts" questions + VIN decoder (`likely` confidence is fine) + My Garage
- Parts: service parts, brakes, clutch, chain/sprocket, cables, filters, lighting, levers/mirrors. **Diagrams for those groups only**
- Search: part number (normalised + supersession) + names with a synonym list
- Product page with fitment banner, offers, alternatives
- Service kit per config
- 2–5 sellers (distributors), onboarded by hand. Seller portal = a simple offers spreadsheet upload
- Checkout: cart, address, pincode ETA, UPI/cards (payment gateway), order tracking via a shipping aggregator
- Returns with a "didn't fit" reason that feeds the fitment review

**Out (named, so they don't sneak in)**
- Number-plate lookup (phase 2; paid API and DPDP consent flow)
- Colour-specific body panels (phase 2)
- UCE, LS410, CI, export models
- Seller self-onboarding and payouts automation (manual payouts at first)
- Fulfilled-by-us warehouse, B2B credit, price history, reviews, photo-based part identification
- Android app (phase 3; the API is built for it from day one)

## 4. Roadmap

| Phase | Scope | Exit test |
|---|---|---|
| **0. Data first** (before any UI) | Vehicle tree for MVP platforms; ~1,500 fitment-checked parts; VIN seed table; admin tool | A mechanic picks 50 random (bike, part) pairs and the system is right on ≥ 48 |
| **1. Web MVP** | §3 "In" list | First 500 orders; "didn't fit" returns < 2% |
| **2. Depth** | Plate lookup, UCE platform, colour panels, seller self-serve portal, more diagrams, workshop accounts | — |
| **3. Android** | Same API; garage sync, reorder, camera for VIN/RC scan (OCR) and part-number labels | — |
| **4. Scale** | Fulfilled-by-us, B2B credit, accessories/GMA, photo part ID | — |

## 5. Tech notes (decide when we build, not now)

- **API first**, because web and Android share it. One backend; web is SSR for SEO (category × config pages are the Boodmo SEO engine: "Clutch plate for Classic 350 2023")
- Relational DB (Postgres): fitment is relational data with lots of joins. A search engine (Meilisearch/Typesense/OpenSearch) for part names and numbers plus synonyms
- Fitment check = one indexed query (part × config). No graph DB or ML needed
- Images and diagrams in object storage behind a CDN. Hotspots stored as coordinates, drawn as SVG overlay

## 6. Open questions for you (they change the plan)

0. **UCE first or newer platforms first?** (§3). UCE probably has more independent-market demand; the newer platforms have cleaner data. Ideally check with 2–3 independent RE mechanics: what do they order most?
1. ~~**Supply:**~~ **Settled (2026-12-08): we have RE distributor/dealer contacts.** They are the first sellers and the main data source. Their sales history also answers Q0. See [doc 06](06-distributor-kickoff.md). Still open: whether their RE agreements allow online / out-of-territory sales
2. **Diagrams:** will we try to license RE's parts catalogue, or redraw our own? (Legal advice needed either way)
3. **Genuine only, or genuine + aftermarket** at launch? Aftermarket raises margin but also raises fitment and fraud risk
4. **Region:** India only? Which cities for the first deliveries?
5. **Pure marketplace, or hold some stock ourselves** for the top 200 parts (faster delivery, better margin, more cash tied up)?
6. **Accessories (crash guards, panniers):** in v1? They are high-margin and fitment is simpler (per model)
