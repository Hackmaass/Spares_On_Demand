# 05 — Business logic

Domain background: [../02-royal-enfield-domain.md](../02-royal-enfield-domain.md), [../03-part-selection-flow.md](../03-part-selection-flow.md). Tables: [06](06-data-schema.md).
All logic lives in `apps/web/src/server/*` (see [08 §3](08-architecture.md#3-repository-layout-one-repo-organised-by-feature)). Pages and `/api/v1` both call it; Android never re-implements it.

## 1. Bike identification → candidate set

A **bike context** = `{ candidates: configId[], colourId?, vinSerial?, source }`.

| Input | Result |
|---|---|
| Nothing | candidates = all configs (fitment shows "Fits N bikes") |
| Model | all configs of that model |
| Model + year | configs of that model whose `year_from ≤ y ≤ year_to` |
| + each answered attribute | filter by `attr = value` |
| VIN | `decodeVin()` → configs from the matching `vin_pattern` (+ year from pos 10) + serial from pos 12–17 |
| Plate (phase 2) | Vahan provider → chassis no. → `decodeVin()` |

**Next question to ask** = the attribute (among `emission, fuel_system, abs, rear_brake, wheels, start, cluster`) that splits the current candidates most evenly. When looking at a specific part: the attribute that splits that part's YES/NO candidates. Stop when one candidate is left or no attribute splits the rest (they're parts-equivalent).

**Platform-overlap helper:** if the candidates span two platforms (e.g. Classic 350 2021 UCE + J), ask the platform question first, with photos.

### VIN decode
```
normalise: uppercase, strip spaces/dashes; must match ^[A-HJ-NPR-Z0-9]{17}$ (no I, O, Q)
validate check digit (pos 9, ISO 3779); on mismatch → "Please re-check", but still allow manual confirmation
wmi = v[0:3]  must be 'ME3', else "Not a Royal Enfield VIN"
vds = v[3:8]; yearChar = v[9]; plant = v[10]; serial = v[11:17]
patterns = vin_pattern where wmi and vds match (wildcards allowed) and (year_char is null or = yearChar)
→ union of configs, confidence = min(pattern.confidence)
no pattern → log to unknown_vin queue; fall back to the picker; when the user finishes picking, store (vin, chosen config) as a training pair
```
VINs are personal data: store them only in `garage_bike` (encrypted column), never in logs, analytics or URLs.

## 2. Fitment engine
`fitment(partId, bikeContext) → { state: FITS|NO|CHECK|NOBIKE, splitAttr?, reason?, fitsCount }`. The algorithm is in [../03 §5](../03-part-selection-flow.md#5-the-fitment-engine-how-fits-is-computed):
- Rows = `fitment` for the part **plus** rows of older revisions linked by `supersession` where `backward_compatible = true`
- Per candidate: YES / NO / UNKNOWN (colour missing, VIN serial missing for breakpoint rows, or a `version` row)
- A **`version` row** means the book lists more than one version and nothing held about the bike picks one; it can only give CHECK. The importer-side rules (`server/catalog/variants.ts`): several part numbers on one key; present in only some of a set of like sections ("Seat" ×5, caliper "Old Type" vs "BBI", spoke vs alloy wheel); an "Old/New Type" section; remarks that limit the row (name badge, chassis, crankshaft code); over/under-size parts; **a section heading, part name or remark that names another model, engine size or emission stage** than the book's bike (each text judged on its own). Paint-named tank sections give `colour` rows instead
- All YES → FITS; all NO → NO; mixed → CHECK with `splitAttr` (an attribute, `colour`, or `frame_no`)
- Only **approved** fitment rows count (`status = 'approved'`)
- Batch version `fitmentMany(partIds[], ctx)` for listings (one SQL query, see [06 §3](06-data-schema.md))
- Must have unit tests for each branch + property test: "adding a candidate never turns NO into FITS"

**Role fallback:** when the result is NO → parts with the same `role_id` whose fitment is FITS for the context, ranked like search.

## 3. Search

**Index:** a `part_search` table in Postgres (one row per part, kept up to date by jobs) with a `tsvector` column (weighted: part numbers A, names B, synonyms/category C) and `pg_trgm` indexes for typo tolerance. Fields:
`part_id, base_no, revision, part_no_variants[], name, rider_name, synonyms[], role, category_path[], brand, origin, config_ids[], model_ids[], platform_ids[], min_price, in_stock, sales_rank`
(The same document shape moves to Meilisearch unchanged if Postgres search stops being enough; see [08 §6](08-architecture.md#6-scaling-path-only-when-the-signal-appears).)

**Part-number normalisation:** `upper → strip spaces, '-', '/', '.'` → `575139F`; also index the bare base `575139`. If the query matches `^[A-Z]{0,3}\d{5,7}[A-Z]?$` after normalisation, treat it as a part-number query: exact base match first, then supersession lookup.

**Text queries:** typo tolerance on; synonyms from the admin list (`tanki → fuel tank`, `silencer → muffler, exhaust`, `blinker → indicator`, `self → starter motor`, `gutka`?, …; build the list from zero-result logs); bike words in the query ("classic 350", "himalayan") are pulled out into a temporary model filter.

**Ranking:** fits the active bike → in stock → origin (genuine first when the user ticked it, else neutral) → text relevance → sales_rank. Pinned results from admin override.

**Re-index:** on part/fitment/offer change via a queue (debounced per part); nightly full rebuild.

## 4. Offers and the buy box
- An **offer** = seller × part: price, MRP, stock, dispatch_days, active
- **Validation on upload:** price ≤ MRP; price within 0.3×–3× the median of other offers (else flagged for review); stock ≥ 0; the part must exist (unmatched lines go to the match report)
- **Buy box winner** (per part, per pincode): among active, in-stock offers, score = `w1·landed_price_rank + w2·delivery_days + w3·seller_rating + w4·genuine_proof`. Weights live in config. Ties → lowest landed price. The ranking rule is published on a policy page (as Boodmo does)
- **Landed price** = price + that seller group's delivery fee share

## 5. Pricing, tax, payments
- All prices are **GST-inclusive** in INR, stored as integer paise
- The invoice is issued **by the seller** (marketplace model); the platform invoices its commission to the seller. The platform collects **TCS (GST)** and handles **TDS (Income Tax §194-O)** per law. A CA must confirm before launch
- HSN code per part role (stored on `part_role`)
- **Delivery fee:** per seller group; free above the threshold (config). Shown before checkout
- **Coupons** (phase 2): platform-funded or seller-funded, min order, one per order
- **COD:** allowed for orders ≤ ₹X (config) and pincodes the courier marks COD-eligible. **Partial COD** for orders above ₹4,000: pay N% online now (config, e.g. 10%), rest on delivery. Turned off for users with ≥ 2 refused COD deliveries
- **EMI:** shown above the provider's minimum, via Razorpay
- Payment flow: create order (`payment_pending`) → Razorpay order → client checkout → webhook `payment.captured` (signature verified) → `placed`. The webhook is the source of truth, not the client callback. Reconciliation job every 15 min for stuck `payment_pending`

> **Interim (2026-12-15):** there is no payment or price yet. Checkout is an order *request*: see [decision 005](../decisions/005-order-requests.md). Sections 5-7 below describe the target; what runs today is `src/server/orders` (statuses `new → quoted → confirmed → dispatched → done`, `cancelled`; the client moves an order freely until it is done or cancelled; a customer may only cancel a `new` request; max 5 open `new` requests per account).

## 6. Cart
- Cart lives server-side for logged-in users, client-side for guests (merged on login)
- Lines hold `partId + offerId + qty`. On open and before checkout: re-price, re-check stock, re-compute fitment; report each change on its line
- Split into **seller groups** = shipments
- Max qty per line = min(offer stock, 10) (anti-hoarding; config)

## 7. Order lifecycle (state machine)

```mermaid
stateDiagram-v2
  [*] --> payment_pending
  payment_pending --> placed: payment captured / COD confirmed
  payment_pending --> cancelled: timeout 30m / user cancels
  placed --> accepted: seller accepts (SLA 24h)
  placed --> cancelled: seller rejects / SLA breach → auto-cancel + refund
  accepted --> packed
  packed --> shipped: courier pickup scanned
  shipped --> delivered
  shipped --> rto: delivery failed / refused
  delivered --> return_requested
  return_requested --> return_picked
  return_picked --> returned: seller inspects OK
  returned --> refunded
  rto --> refunded: prepaid
  cancelled --> refunded: if paid
  refunded --> [*]
  delivered --> [*]: return window closes
```
- State lives on the **shipment** (one per seller group); the order status is derived (`partially shipped` etc.)
- Every transition → `order_event` row (who, when, from, to, note): an audit trail
- Cancellation by the customer is allowed until `packed`
- Courier webhooks (Shiprocket) drive `shipped / delivered / rto`

## 8. Returns and refunds
- Window: N days after delivery (config; agree with distributors). Electrical parts: replacement only if faulty (policy TBD)
- Reasons: `didnt_fit`, `damaged`, `wrong_item`, `not_needed`, `defective`
- **`didnt_fit` with fitment shown as FITS** → the platform pays return shipping and opens a **fitment review task** linked to the fitment row(s); `CHECK`/`NO` at the time of order → the customer was warned, normal policy applies. The bike context checked at order time is stored on the order line for this
- Refund to the original method (Razorpay refund API) or store credit (phase 2); COD refunds via UPI ID / bank (collected in the return flow)
- Seller rejects a return → photo evidence → admin decides

## 9. Seller settlement
- Commission % per category (config, `commission_plan`), deducted at settlement
- Settlement cycle: T+7 after the return window closes, per shipment
- Statement lines: sale, commission, shipping charged, TCS, TDS, adjustments (returns, penalties)
- Payouts via Razorpay Route / bank transfer; manual approval in the MVP

## 10. Notifications
> **Interim:** one email to `ORDER_ALERT_EMAILS` per new request and one confirmation to the customer (Resend). The customer's success page also offers "Send on WhatsApp" (a `wa.me` link, no personal data in it).

| Event | Customer | Seller |
|---|---|---|
| Order placed | WhatsApp + SMS + email | New order alert (WhatsApp + portal) |
| Shipped (tracking link) | WhatsApp + SMS | — |
| Out for delivery / delivered | WhatsApp | — |
| Payment failed (retry link) | SMS | — |
| Return updates | WhatsApp | Return request |
| Accept SLA near breach | — | WhatsApp at 18h |
Templates are pre-approved (WhatsApp Business rules). Opt-in and opt-out are respected. No marketing messages in v1.

## 11. Auth and roles
> **Interim:** customers do not sign in: a random device cookie lists their orders. Only the client signs in, with Google (Auth.js) at `/staff`; the client is whoever is in `ADMIN_EMAILS`. Phone OTP below replaces this once DLT registration clears.

- Customer: phone + OTP (MSG91), session cookie (httpOnly, SameSite=Lax), 30-day sliding
- Seller users: phone OTP + seller membership; roles `owner`, `staff`
- Staff: SSO (Google Workspace) + roles `catalog_editor`, `catalog_approver`, `ops`, `finance`, `admin`; least privilege; every admin action audited
- Rate limits: OTP send 3 / 10 min per phone and per IP; search 30 req/s per IP

## 12. Catalogue governance
- Fitment rows: `draft → pending → approved / rejected`; the approver must differ from the editor
- Each row has a `source` (rec. `re_catalogue`, `distributor`, `brand_catalogue`, `measurement`, `customer_feedback`) + `source_ref`
- Bulk revoke by source (if a source proves bad)
- Sellers can only **suggest** (phase 2); nothing they send changes the catalogue directly
