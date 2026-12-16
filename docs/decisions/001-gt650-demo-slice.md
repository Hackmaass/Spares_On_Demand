# 001: First build is a GT 650 demo slice

Date: 2026-12-09. Status: accepted for the demo; revisit before M1. **Scope, catalogue and look replaced by [002](002-multi-bike-boodmo-layout.md)**; the mocked-data rows below still apply.

## Decision
The first build covers one bike, the Continental GT 650 BSVI, end to end on the storefront. Data we don't hold is mocked and labelled.

| Area | What this build does | Replace when |
|---|---|---|
| Catalogue | `tools/import_catalogue.py` turns the parts book PDF into `apps/web/src/server/catalog/data/gt650.json`, read into memory. No database | Admin import or a second parts book arrives (Drizzle + Supabase, [06](../dev/06-data-schema.md)) |
| Prices, sellers, delivery, dispatch | Deterministic mock values, sellers prefixed `TEST-` | Distributor price and stock feed |
| Fitment | From the book. Tank and decal parts are tied to the paint they are listed under. "Superseded by" notes are quoted, never auto-applied | Distributor or service bulletin confirms backward compatibility |
| Golden set | Provisional, read off the book | A mechanic's 50 checked pairs |
| Bike, cart, last order | Cookies on the visitor's browser | Accounts (M3) |
| Checkout | **Replaced by [005](005-order-requests.md)** (order requests saved to the database). Was: validated the address, stored none of it, took no money | Razorpay + orders (M3) |
| Drawings | **Replaced by [003](003-publish-drawings.md):** committed in `apps/web/private/diagrams/` and shown in deploys | Legal answer on redrawing vs licensing |
| Service basket | Common wear parts, not the official service schedule | We hold the schedule |

## Not built
OTP login, payments, orders and returns, account, seller portal, admin, `/api/v1`, VIN or plate lookup, pincode ETA, analytics, Hindi.

## Re-importing
`python tools/import_catalogue.py "<parts book.pdf>"` (needs `pymupdf` and `pillow`). It stops on any row it cannot read cleanly. A fresh clone has no drawings until this is run.
