# 06 — Data schema (Postgres)

Entity overview: [../04-catalog-data-model.md](../04-catalog-data-model.md). This is the build-level schema; Drizzle definitions live in `apps/web/src/server/db/schema/*.ts`, one file per area below.

Conventions: every `*_hash` column holding personal data (phone, VIN, recipient) is a **keyed HMAC-SHA256** with the server secret `PII_HASH_KEY`, never a plain hash (see [08 §5](08-architecture.md#5-security-essentials)) · `id uuid pk default gen_random_uuid()` unless noted · `created_at/updated_at timestamptz` on every table · money `bigint` paise · enums as Postgres enums · soft delete only where stated (`archived_at`).

## 1. Vehicles

```sql
platform        (id, code text unique /* 'J350','TWIN650','SHERPA450','UCE','LS410' */, name, engine_cc int, sort int)
model           (id, platform_id fk, slug unique, name /* 'Classic 350' */, year_from int, year_to int null, photo_url, active bool)
bike_config     (id, model_id fk, slug unique, label /* 'Dual ABS · Alloy · 2021–24' */,
                 year_from int, year_to int null,
                 emission  enum('BS3','BS4','BS6','BS6_2'),
                 fuel_system enum('carb','efi'),
                 abs enum('none','single','dual'),
                 rear_brake enum('drum','disc'),
                 wheels enum('spoke','alloy'),
                 start enum('kick','es','kick_es'),
                 cluster enum('analog','semi_digital','tripper','tft'),
                 market enum('IN') default 'IN',
                 spec jsonb /* cc, power, torque, oil_qty_l, oil_grade… for the spec sheet */)
colour          (id, config_id fk, edition text, name, swatch_hex, photo_url)
vin_pattern     (id, wmi char(3) default 'ME3', vds_pattern text /* 5 chars, '_' = wildcard */,
                 year_char char(1) null, plant_char char(1) null,
                 confidence enum('exact','likely'), sightings int, notes)
vin_pattern_config (vin_pattern_id fk, config_id fk, pk(both))
unknown_vin     (id, vin_hash text /* HMAC-SHA256(PII_HASH_KEY, vin), not the VIN */, vds text, year_char, chosen_config_id fk null, created_at)
```
Index: `bike_config(model_id, year_from, year_to)`.

## 2. Catalogue

```sql
part_role       (id, code unique /* 'oil_filter' */, name, rider_name, hsn_code, category_id fk)
category        (id, parent_id fk null, slug, name, icon, sort)
brand           (id, name, slug, is_re bool)
part            (id, base_no text, revision text null, part_no_display text /* '575139/F' */,
                 part_no_norm text /* '575139F' */, slug unique,
                 name, rider_name, role_id fk, brand_id fk,
                 origin enum('genuine_re','oem_supplier','aftermarket'),
                 specs jsonb, images jsonb /* [{url, alt, w, h}] */,
                 is_kit bool default false, status enum('draft','live','discontinued'))
                 unique nulls not distinct (base_no, revision, brand_id) /* null revision must not allow duplicates */
supersession    (old_part_id fk, new_part_id fk, backward_compatible bool, note, pk(old,new))
cross_ref       (part_a_id fk, part_b_id fk, type enum('exact','functional'), source, pk(a,b))
kit_item        (kit_part_id fk, part_id fk, qty int, pk(kit,part))
fitment         (id, part_id fk, config_id fk, colour_id fk null,
                 vin_serial_from int null, vin_serial_to int null,
                 engine_no_from text null, engine_no_to text null,
                 qty int default 1, note,
                 status enum('draft','pending','approved','rejected'),
                 source enum('re_catalogue','distributor','brand_catalogue','measurement','customer_feedback'),
                 source_ref text, created_by fk, approved_by fk null, approved_at)
figure_group    (id, code, name, sort)                        -- Engine, Frame & body…
figure          (id, group_id fk, title, image_url, width, height, source_note)
figure_config   (figure_id fk, config_id fk, condition jsonb null /* {"abs":"dual"} */, pk(figure,config))
figure_item     (id, figure_id fk, callout_no text, part_id fk null /* null = not serviced */,
                 qty int, note, hotspots jsonb /* [{x,y}] in image px */)
service_template(id, platform_id fk, interval_km int, interval_months int)
service_line    (template_id fk, role_id fk, qty numeric, note, pk(template,role))
synonym         (id, term text, maps_to text[] , active bool)
part_search     (part_id pk fk, doc tsvector, part_nos text[], name_trgm text, config_ids uuid[],
                 model_ids uuid[], min_price bigint, in_stock bool, sales_rank int)
```
Indexes: `fitment(part_id, status)`, `fitment(config_id, status)`, `part(part_no_norm)`, `part(base_no)`, GIN on `part_search.doc`, GIN trgm on `part_search.name_trgm` and `part_nos`, GIN on `config_ids`.

## 3. The fitment query (batch, used by listings)

```sql
-- $1 = part ids, $2 = candidate config ids
with rows as (
  select f.part_id, f.config_id, f.colour_id, f.vin_serial_from, f.vin_serial_to
  from fitment f where f.status='approved' and f.part_id = any($1) and f.config_id = any($2)
  union all
  select s.new_part_id, f.config_id, f.colour_id, f.vin_serial_from, f.vin_serial_to
  from supersession s join fitment f on f.part_id = s.old_part_id
  where s.backward_compatible and f.status='approved'
    and s.new_part_id = any($1) and f.config_id = any($2)
)
select * from rows;
```
The YES/NO/UNKNOWN per candidate and the FITS/NO/CHECK fold happen in TypeScript (`src/server/fitment`). This is one round trip per listing page.

## 4. Commerce
> **Interim (built, 2026-12-15):** `orders` and `order_lines` in `apps/web/src/server/db/schema.ts` (migration `apps/web/drizzle/0000_orders.sql`). `orders` holds the customer's name and a device id (column `user_email`, from when customers signed in with Google), AES-GCM encrypted `phone_enc` and `address_enc`, the saved bike, `status`, `quote_paise`, `client_note`. `order_lines` snapshots part number, name, quantity and the fit state at order time. The tables below are the target and replace these in M3.


```sql
app_user        (id, phone_enc bytea, phone_hash text unique, name, email null, created_at, deleted_at null)
session         (id, user_id fk, expires_at, ua, ip_hash)
otp             (phone_hash, code_hash, expires_at, attempts int)
garage_bike     (id, user_id fk, config_id fk null, candidates uuid[] /* when not fully resolved */,
                 colour_id fk null, vin_enc bytea null, vin_serial int null, reg_no_enc bytea null,
                 nickname, odometer_km int, is_active bool)
address         (id, user_id fk, name, phone_enc, line1, line2, landmark, city, state, pincode char(6), gstin null, is_default)

seller          (id, legal_name, display_name, slug, gstin, pan_enc, status enum('applied','active','paused','closed'),
                 genuine_verified bool, rating numeric, commission_plan_id fk, bank_ref text /* provider fund-account id */)
seller_user     (seller_id fk, user_id fk, role enum('owner','staff'), pk(both))
pickup_address  (id, seller_id fk, …address fields, shiprocket_pickup_id)
offer           (id, seller_id fk, part_id fk, price bigint, mrp bigint, stock int, dispatch_days int,
                 active bool, flagged bool, unique(seller_id, part_id))

cart            (id, user_id fk null, anon_id text null, updated_at)
cart_line       (cart_id fk, offer_id fk, qty int, pk(cart, offer))

orders          (id, number text unique /* SOD-2612-000123 */, user_id fk, address_snapshot jsonb,
                 bike_snapshot jsonb /* bike context at order time */, subtotal, delivery_fee, discount, total,
                 payment_method enum('upi','card','netbanking','emi','cod','partial_cod'),
                 payment_status enum('pending','captured','failed','refunded','partially_refunded'),
                 idempotency_key text unique, created_at)
shipment        (id, order_id fk, seller_id fk, status enum('payment_pending','placed','accepted','packed','shipped',
                 'delivered','rto','cancelled','return_requested','return_picked','returned','refunded'),
                 courier, awb, tracking_url, eta date, sla_accept_by timestamptz)
order_line      (id, shipment_id fk, part_id fk, offer_id fk, part_snapshot jsonb, qty, unit_price, mrp,
                 fitment_state_at_order enum('FITS','NO','CHECK','NOBIKE'))
order_event     (id, shipment_id fk, from_status, to_status, actor_type, actor_id, note, at)
payment         (id, order_id fk, provider 'razorpay', provider_order_id, provider_payment_id, amount, status, raw jsonb)
refund          (id, payment_id fk, amount, reason, provider_refund_id, status)
return_request  (id, shipment_id fk, lines jsonb, reason enum('didnt_fit','damaged','wrong_item','not_needed','defective'),
                 photos jsonb, status, refund_method, fitment_review_id fk null)
fitment_review  (id, fitment_id fk null, return_request_id fk, outcome enum('row_wrong','customer_error','seller_error','unclear') null)

commission_plan (id, name, rules jsonb /* {category_id: pct} */)
settlement      (id, seller_id fk, period_start, period_end, gross, commission, tcs, tds, adjustments, net, status, paid_at)
settlement_line (settlement_id fk, shipment_id fk, …amounts)
```

## 5. Platform tables

```sql
job             (id bigserial, type text, payload jsonb, run_at timestamptz, attempts int, max_attempts int,
                 locked_until timestamptz null, last_error text, done_at null)  -- picked with FOR UPDATE SKIP LOCKED
audit_log       (id bigserial, actor_id, actor_type, action, entity, entity_id, diff jsonb, at)
staff_user      (id, email unique, name, roles text[])
banner          (id, placement, title, body, href, starts_at, ends_at, active)
notification_log(id, channel, template, to_hash, status, provider_id, at)
search_log      (id bigserial, q_norm text, results int, clicked_part_id null, at)   -- no user id
```

## 6. Seed and migrations
- Migrations: `drizzle-kit generate` → SQL files in git; applied by CI on deploy to staging, manually promoted to prod
- `pnpm db:seed` loads **synthetic** data (fake part numbers prefixed `TEST-`) so nothing fake can reach production by accident; the seed refuses to run when `NODE_ENV=production`
- Real catalogue data arrives through admin imports (CSV for parts, offers and fitment), never through seed files
