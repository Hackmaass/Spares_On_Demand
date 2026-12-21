# 005: Order requests instead of checkout

Date: 2026-12-15. Status: accepted; the saved-order flow is switched off by [006](006-whatsapp-only-orders.md) until a database exists. Design: [docs/superpowers/specs/2026-12-15-order-requests-design.md](../superpowers/specs/2026-12-15-order-requests-design.md). Plan: [docs/superpowers/plans/2026-12-15-order-requests.md](../superpowers/plans/2026-12-15-order-requests.md).

## Decision
We have no real prices (too many parts, prices change often). Until we do, the shop is a request-for-quote shop: the customer sends an order request (no sign-in), and the client (distributor) answers by phone or WhatsApp with price and availability, then completes the sale outside the site.

| Area | What it does now | Replace when |
|---|---|---|
| Prices, MRP, delivery fees, seller names | Hidden everywhere behind `SHOW_PRICES` (since 2026-12-21 the distributor's real MRP shows for the parts it covers, see [014](014-price-list.md); demo prices stay hidden) (`NEXT_PUBLIC_PRICES=on` shows the demo prices again). Labels "Request now" and "Send order request" were changed outright and need reverting with it | Distributor price and stock feed |
| Login | **No customer login** (2026-12-16). A customer fills in name, mobile, address and an optional note, and sends. A random device id in a cookie (`sod_device`, 1 year) ties "My orders", reorder and cancel to that browser; the id is stored in the old `user_email` column. Clearing cookies or changing phone starts a new list. Google sign-in (Auth.js) stays for the owner only, at the unlinked `/staff`. No customer email, so no confirmation email: the customer gets WhatsApp and the owner gets the alert | Phone OTP once DLT registration clears (docs/dev/05 §11) |
| Orders | `orders` and `order_lines` in Postgres. Phone and address AES-256-GCM encrypted with `DATA_KEY`. Statuses `new, quoted, confirmed, dispatched, done, cancelled`. At most 5 open `new` requests per account | The full order state machine, payments and shipping (docs/dev/05 §5-7, M3) |
| Client's inbox | `/admin/orders` (phone first, home-screen app via a manifest), admin = Google account in `ADMIN_EMAILS`. Call, WhatsApp customer, status buttons, a quote and note the customer sees | Seller portal (M4) |
| Notifications | Email via Resend to `ORDER_ALERT_EMAILS`. The customer can also tap "Send on WhatsApp" (a `wa.me` link with order number, first name, bike and parts, never phone or address) | WhatsApp Business API (needs Meta approval) |
| Local database | `DATABASE_URL=pglite:<folder>` runs an in-process Postgres (PGlite) for `next dev` and E2E. Excluded from deploys | Never used in production |

## Not built
Payments, shipping, invoices, returns, phone-OTP login, abuse protection beyond 5 open requests per device (clearing cookies resets it; add a honeypot or rate limit if spam arrives), per-line quotes, push notifications, retention and deletion rules for orders (DPDP; lawyer).

## Costs at launch
Supabase Pro about $25 a month (the free plan pauses when idle and has no real backups; do not take real orders on it) and Vercel Pro about $20 a month (the free plan is for non-commercial use). Resend and Google sign-in are free. Confirm current plans before launch.
