# 07 — API (`/api/v1`)

Who uses it: the Android app (later), partners (later), and client-side widgets on the web. Server-rendered web pages call `src/server/*` directly, so there is **one implementation and two entry points**.

Conventions
- JSON, camelCase, money as `{ "paise": 45000 }`, dates ISO 8601 UTC
- Request/response shapes are Zod schemas in `src/server/*/schemas.ts`; the OpenAPI doc is generated from them (`/api/v1/openapi.json`) and the Expo client is generated from that
- Auth: `Authorization: Bearer <session token>` (mobile) or session cookie (web)
- Errors: `{ "error": { "code": "OFFER_OUT_OF_STOCK", "message": "…", "field"?: "…" } }` with proper HTTP status
- Writes accept `Idempotency-Key`; required on `POST /orders` and payments
- Bike context on any catalogue call: `?bike=<garageBikeId>` or `?config=<id>` or `?candidates=<id,id>`, plus `&colour=` and `&vinSerial=`
- Pagination: `?cursor=&limit=` (max 50)
- Versioning: breaking change → `/api/v2`; v1 is supported for 12 months after that

## Catalogue and bikes (public)
| Method & path | Returns |
|---|---|
| `GET /home` | Platforms + models, categories, kits, banners |
| `GET /platforms` · `GET /models?platform=` | Vehicle tree |
| `GET /models/:slug` | Model + years + configs summary |
| `GET /configs/:id` | Spec sheet, colours |
| `POST /bike/resolve` | Body `{modelId?, year?, answers?, vin?}` → `{candidates[], nextQuestion?{attr, options[{value,label,photo}]}, confidence}` |
| `POST /bike/vin` | Body `{vin}` → decode result (never echoes the VIN back in logs) |
| `GET /search?q&filters&sort&cursor` | Parts with fitment chips, facets, `redirect?` for part-number hits |
| `GET /search/suggest?q` | Grouped suggestions (part numbers, parts, categories, bikes) |
| `GET /categories` · `GET /categories/:slug/parts` | Tree; listing |
| `GET /parts/:slug` | Part + fitment + supersession + alternatives + compatibility |
| `GET /parts/:id/offers?pincode=` | Offers with landed price + ETA, buy box first |
| `GET /parts/:id/related` | "You'll also need", alternatives |
| `POST /fitment/check` | Body `{partIds[], bike…}` → states per part (cart, diagrams) |
| `GET /configs/:id/figures` · `GET /figures/:id` | Diagram groups; figure with items + hotspots + fitment per row |
| `GET /configs/:id/service-kit?km=` | Resolved service lines |
| `GET /kits/:slug` | Kit lines |
| `GET /pincode/:pin` | City, state, serviceable, COD allowed |

## Customer (auth)
| Method & path | Notes |
|---|---|
| `POST /auth/otp` · `POST /auth/verify` | Phone → OTP → session token |
| `POST /auth/logout` | |
| `GET/POST/PATCH/DELETE /me/garage[/:id]` | Garage bikes; `PATCH` sets active / odometer / answers |
| `GET/POST/PATCH/DELETE /me/addresses[/:id]` | |
| `GET /me/cart` · `PUT /me/cart/lines` · `DELETE /me/cart/lines/:offerId` | Cart; response includes per-line changes (price/stock/fitment) |
| `POST /checkout/quote` | Address + cart → shipments, fees, COD options, total |
| `POST /orders` | Creates order `payment_pending` + Razorpay order; returns the client payload |
| `GET /me/orders` · `GET /me/orders/:id` | With shipments and timeline |
| `POST /me/orders/:id/cancel` | Until `packed` |
| `POST /me/orders/:id/returns` | Return request |
| `GET /me/orders/:id/invoice/:shipmentId` | PDF (signed URL) |
| `POST /me/privacy/export` · `POST /me/privacy/delete` | DPDP rights |
| `POST /track` | Order no. + phone OTP → status (no account) |

## Seller (auth + seller role)
`GET /seller/dashboard` · `GET/PATCH /seller/offers` · `POST /seller/offers/import` (CSV → match report) · `GET /seller/orders` · `POST /seller/shipments/:id/{accept|reject|packed|label|handover}` · `GET /seller/returns` · `POST /seller/returns/:id/decision` · `GET /seller/settlements`

## Admin
Admin pages use server actions directly; no public admin API in v1.

## Webhooks and cron (internal)
| Path | Purpose |
|---|---|
| `POST /api/webhooks/razorpay` | `payment.captured`, `payment.failed`, `refund.processed` (HMAC verified, idempotent by event id) |
| `POST /api/webhooks/shiprocket` | Tracking status → shipment transitions |
| `POST /api/webhooks/whatsapp` | Delivery receipts, opt-outs |
| `GET /api/cron/jobs` (every minute) | Runs due rows from `job` |
| `GET /api/cron/reconcile-payments` (15 min) | Stuck `payment_pending` |
| `GET /api/cron/sla` (15 min) | Seller accept SLA reminders / auto-cancel |
| `GET /api/cron/nightly` | Search reindex, sitemaps, settlement batch, backup check |
Cron routes require the `CRON_SECRET` header.
