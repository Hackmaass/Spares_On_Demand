# Order requests: accounts, saved orders, and the client's phone inbox

Date: 2026-12-15. Status: approved in conversation, awaiting the owner's read of this file.

## Intent
We have no real prices (too many parts, prices change often). So the shop stops pretending to sell and becomes a **request-for-quote** shop: the customer finds the right part (fitment stays our strength), signs in, and sends an order request. The client (the distributor, who works almost entirely from a phone) receives it, works out price and stock by hand, contacts the customer, and completes the sale outside the site. Payment, shipping and invoices are **not** on the site in this phase.

## Goals
- A customer goes from cart to "request sent" in about a minute: one-tap Google sign-in at the last step, address pre-filled on repeat orders, one-tap reorder.
- Nothing is lost: every request is saved to the database first; WhatsApp and email are only notifications.
- The client manages everything from a phone: gets an email, taps the link, sees the order, calls or WhatsApps the customer in one tap, sets the status, optionally adds a quote and a note the customer can see.
- Monthly cost stays minimal (see Costs).

## Non-goals (this phase)
Online payment, shipping labels, invoices, SMS or phone-OTP login, WhatsApp Business API automation, multiple sellers, a seller portal, returns, coupons, Hindi. Email-link login for people without Google (add only if customers ask).

## Anti-goals
- Showing invented prices as if real (CLAUDE.md rule 7). Prices are hidden everywhere behind one switch, not deleted.
- Personal data in URLs or logs (rule 6). The WhatsApp message carries order number, first name, bike and parts, **never** phone or address (the client reads those on the order page).
- A real order carrying a `TEST-` number, or a test order looking real. Orders created outside production are numbered `TEST-SOD-…`; production orders `SOD-…`.

## Constraints
One app, one database (rule 3): Next.js on Vercel plus Supabase Postgres, both already in the architecture. No new service beyond Resend (already planned). Business logic only in `src/server/<feature>` (rule 4). Money in integer paise (rule 5). Phone and address encrypted at rest (rule 6). Fitment code is untouched; the order stores the fit state per line so the client can see a "does not fit" warning before quoting.

## Approaches considered
- **A. Chosen:** DB-backed orders, Google sign-in, an `/admin/orders` page for the client, email alert plus a customer-side "Send on WhatsApp" button.
- B. No database, only email or a WhatsApp link: cheapest, but no accounts, no "My orders", no status, and an order lost if the customer skips the send tap. Rejected: the owner wants accounts.
- C. WhatsApp Business API automation: best long-term, blocked by weeks of Meta and BSP approvals and has per-message cost. Deferred; the order table is the same, so it can be added later as one more notifier.
- Login alternatives: phone OTP (needs SMS DLT approval, per-SMS cost) and email magic link (an extra step for the customer). Google needs no approval and costs nothing.

## Design

### Customer flow
1. Browse and fill the cart as a guest (cookie cart, as today). Prices are not shown; "Checkout" becomes **"Send order request"**.
2. At that step, if not signed in, "Continue with Google". The cart cookie survives the round trip.
3. Form: name (from Google, editable), mobile (required, 10 digits, not verified yet), address, optional note. On a repeat order everything is pre-filled from the last order.
4. Submit saves the order, clears the cart, emails the client (and a confirmation to the customer), and lands on the success page.
5. Success page: the order number, the status, and a large **"Send on WhatsApp"** button that opens `https://wa.me/<client number>?text=<message>` so the customer sends the order to the client's WhatsApp in one tap. It is a button, not an automatic redirect (a surprise app switch is confusing and the order is already saved either way).
6. **My orders** (`/account/orders`, `/account/orders/<id>`): status, parts, quote and note from the client, **Reorder** (puts the lines back in the cart).

### Client flow
- Email "New order SOD-XXXXXX: 3 parts, <bike>" with a link to `/admin/orders/<id>`.
- `/admin/orders`: new orders on top, status filter. Added to the home screen from the phone's browser menu (a web app manifest makes it look like an app; no push notifications in this phase).
- Order page: customer name, **Call** and **WhatsApp customer** buttons (the latter pre-fills "Hello <name>, about your order SOD-… from Spares on Demand…"), address, the bike, the parts with fit state, status buttons, quote field (rupees entered, stored as paise), a note shown to the customer.
- Access: signed in with a Google account listed in `ADMIN_EMAILS`. Everyone else gets a 404.

### Statuses
`new → quoted → confirmed → dispatched → done`, and `cancelled` from any state before `done`. The customer can cancel only while `new`. Going back one step is allowed (the client taps wrongly on a phone); skipping forward is allowed too. Only `done` and `cancelled` are final.

### Data
Drizzle on Supabase (pooler, `prepare: false`), SQL migrations in git.
- `orders`: `id` uuid, `number` unique, `user_email`, `user_name`, `phone_enc`, `address_enc`, `note`, `bike_config_id`, `bike_paint`, `status`, `quote_paise` nullable, `client_note` nullable, `created_at`, `updated_at` (UTC).
- `order_lines`: `order_id`, `part_no`, `part_name` (snapshot), `qty`, `fit` (the `Fitment` state at order time).
- No `users` table: Auth.js uses signed (JWT) sessions with no adapter. The customer is identified by Google email; "My orders" is `where user_email = session email`. Pre-fill reads the latest order.
- Phone and address use AES-256-GCM with `DATA_KEY` (32 random bytes, base64) in the Vercel environment. Losing the key loses the data; keep a copy in the owner's password manager.

### Cart changes
The cookie cart keeps working. Seller ids in it are ignored: a request merges lines by part number. The cart page and `OrderSummary` stop showing price, delivery, savings and the "Shipment from TEST-Seller" heading. The existing `lib/flags.ts` gains `SHOW_PRICES` (true only when `NEXT_PUBLIC_PRICES=on`, like `DRAWINGS_ON`); each price display checks it, so prices come back with one environment change and a redeploy when real data exists.

### Notifications
`src/server/notify`: `sendEmail()` over the Resend HTTP API (no SDK). Free tier covers about 3,000 emails a month. To email addresses other than the account owner's, Resend needs a verified sending domain; before the domain is verified, alerts go to the Resend account owner only (set the client as that owner, or verify the domain first). A failed email never fails the order: it is logged without personal data and the order is still saved. The client sees all orders on the page regardless.

### Safety
- Server action re-validates everything with Zod (reusing `addressSchema` minus `payment`, plus `note` ≤ 300 chars); the cart is re-read from the cookie and re-checked against the catalogue.
- At most 5 orders in status `new` per account (stops spam and double-taps); the submit button also disables while pending.
- A customer can only read their own orders; every admin route checks `ADMIN_EMAILS` on the server.
- Tests can't sign in with Google, so a test-only credentials login exists only when `E2E_LOGIN=1` **and** `VERCEL_ENV` is not `production`; the app refuses to start the provider otherwise.

### Costs
Free while building. At launch: Supabase Pro (about $25 a month, for backups and no pausing) and Vercel Pro (about $20 a month; the free plan is for non-commercial use). Resend, Google sign-in: free. Confirm current plans before launch. This is the biggest owner decision: launching on Supabase Free means no real backups and a project that pauses when idle, which is unacceptable for orders.

### What the owner must supply
A Supabase project (database URL), a Google OAuth client (id and secret), a Resend key, the client's WhatsApp number and email addresses, and the Vercel environment values: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `DATA_KEY`, `RESEND_API_KEY`, `ORDER_WHATSAPP`, `ORDER_ALERT_EMAILS`, `ADMIN_EMAILS`. The footer phone number in the code is still unconfirmed.

## Left to the builder
Table and column naming details, the exact wording of strings (go in `lib/strings.ts`), the look of the admin pages (inherit `DESIGN.md`; use `/impeccable`), and how to wire Auth.js into this Next.js version (read `node_modules/next/dist/docs` first; if Auth.js does not support it, use Google OAuth directly with a signed cookie, same behaviour).

## Open questions for the owner (do not block the build)
Client's WhatsApp number and email; whether Resend sends from a verified domain at launch; Supabase and Vercel plan at launch; how long to keep orders and what to delete on a customer's request (DPDP), to settle with the lawyer.
