# Order Requests Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Customers sign in with Google and send an order request (no prices, no payment); the client manages requests from a phone page, is emailed on each new one, and the customer can send the order to the client's WhatsApp in one tap.

**Architecture:** Next.js app (`apps/web`) gains Supabase Postgres through Drizzle, Auth.js Google sign-in with signed-cookie sessions, and a Resend email notifier. Logic lives in `src/server/{crypto,orders,notify,auth}`; pages and server actions only call it. Storefront prices hide behind one flag.

**Tech Stack:** Next.js 16.5 (read `node_modules/next/dist/docs` before writing route, action or middleware code), React 19, Zod 4, Vitest, Playwright, plus new: `drizzle-orm`, `postgres`, `drizzle-kit`, `next-auth` (Auth.js v5).

**Spec:** `docs/superpowers/specs/2026-12-15-order-requests-design.md`. Repo rules: `CLAUDE.md` (business logic only in `src/server`; money in paise; no personal data in logs or URLs; UI work goes through `/impeccable` and inherits `DESIGN.md`; strings in `src/lib/strings.ts`).

## Global Constraints
- Phone and address are stored AES-256-GCM encrypted with `DATA_KEY` (32 random bytes, base64); never logged, never in a URL.
- Order numbers: `SOD-XXXXXX` in production, `TEST-SOD-XXXXXX` everywhere else (alphabet without 0/O/1/I/L).
- Statuses: `new, quoted, confirmed, dispatched, done, cancelled`. Only `done` and `cancelled` are final. Customers may only cancel, and only while `new`.
- At most 5 orders in status `new` per account. Note ≤ 300 chars. WhatsApp text never contains phone or address.
- `quote_paise` is an integer in paise. Times are UTC in the DB, IST in the UI.
- Env names: `DATABASE_URL, AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, DATA_KEY, RESEND_API_KEY, ORDER_WHATSAPP, ORDER_ALERT_EMAILS, ADMIN_EMAILS, E2E_LOGIN, NEXT_PUBLIC_PRICES`. `.env.example` lists names only.
- Test login (`E2E_LOGIN=1`) must be impossible when `VERCEL_ENV === "production"`.
- Fitment code is not modified. Existing `pnpm test` and the fitment golden set must keep passing.

## Review Focus
1. Customer double-taps "Send order request", or already has 5 `new` orders → exactly one order is saved; the limit shows a plain message (Task 3, 7).
2. Signed in with an empty or stale cart (a part removed from the catalogue) → redirect to `/cart`, never an empty order (Task 7).
3. A 30-line cart → the WhatsApp link stays under 1,800 characters, with a "see the full order" link in place of the cut lines (Task 3).
4. Another customer's order id, or `/admin/*` as a non-admin → 404, not a redirect or an error page (Tasks 8, 9).
5. Phone typed as `+91 98765 43210`, `098765 43210` or with dashes → accepted and stored as 10 digits (Task 3).
6. Resend down or key missing → the order is still saved and the success page shows (Task 6, 7).
7. Names with emoji or `&` or `#` survive in the WhatsApp text (Task 3).

---

### Task 1: Database foundation
**Owner input needed first:** a Supabase project; its pooled connection string (port 6543) in `apps/web/.env.local` as `DATABASE_URL`.

**Files:**
- Create: `apps/web/src/server/db/index.ts`, `apps/web/src/server/db/schema.ts`, `apps/web/drizzle.config.ts`, `apps/web/drizzle/0000_orders.sql` (generated), `apps/web/.env.example`
- Modify: `apps/web/package.json`, `apps/web/src/lib/flags.ts`, `.gitignore` (ensure `.env.local` is ignored)

**Interfaces:**
- Produces: `db` (Drizzle client, `postgres(url, { prepare: false })`), tables `orders` and `orderLines` from `schema.ts` with the columns in the spec's Data section (`orders.id` uuid default random; `orders.status` text default `'new'`; `order_lines.fit` text), `SHOW_PRICES: boolean` from `lib/flags.ts` (`process.env.NEXT_PUBLIC_PRICES === "on"`, default off).

- [ ] **Step 1:** `pnpm add drizzle-orm postgres` and `pnpm add -D drizzle-kit` in `apps/web`. Add scripts `db:generate` (`drizzle-kit generate`) and `db:migrate` (`drizzle-kit migrate`). CLAUDE.md says "no `db:*` commands": update that line in Task 10.
- [ ] **Step 2:** Define `orders` and `orderLines` in `schema.ts` (`order_lines.order_id` references `orders.id` with cascade; index on `orders.user_email` and `orders.status, created_at`).
- [ ] **Step 3:** Add `SHOW_PRICES` to `lib/flags.ts` beside `DRAWINGS_ON`, same comment style.
- [ ] **Step 4:** Run `pnpm db:generate`, read the generated SQL, then `pnpm db:migrate`. Expected: tables exist in the Supabase table editor. Never edit an applied migration afterwards.
- [ ] **Step 5:** Commit: `git add apps/web/src/server/db apps/web/drizzle apps/web/drizzle.config.ts apps/web/.env.example apps/web/package.json apps/web/pnpm-lock.yaml apps/web/src/lib/flags.ts && git commit -m "Add database schema for order requests"`

### Task 2: Encryption helper
**Files:** Create `apps/web/src/server/crypto/index.ts`, `apps/web/src/server/crypto/crypto.test.ts`

**Interfaces:** Produces `encrypt(plain: string, key?: string): string` and `decrypt(blob: string, key?: string): string`; `key` defaults to `process.env.DATA_KEY` (base64, 32 bytes) and a missing or wrong-length key throws. Output format `v1.<iv>.<tag>.<cipher>` (base64url parts).

- [ ] **Step 1:** Write tests: round trip returns the input (including "आ 😀 12/B"); two encryptions of the same text differ; flipping one character of the blob makes `decrypt` throw; a different key throws; a 16-byte key throws.
- [ ] **Step 2:** `pnpm test crypto` → FAIL (module missing).
- [ ] **Step 3:** Implement with `node:crypto` `aes-256-gcm`, a fresh 12-byte IV per call.
- [ ] **Step 4:** `pnpm test crypto` → PASS. Commit: `git add apps/web/src/server/crypto && git commit -m "Add AES-GCM helper for personal data"`

### Task 3: Order logic
**Files:** Create `apps/web/src/server/orders/index.ts` (pure logic), `apps/web/src/server/orders/store.ts` (database access), `apps/web/src/server/orders/orders.test.ts`

**Interfaces:**
- Consumes: `CartLine`, `MAX_QTY` from `../cart`; `partByNumber`, `partFitment`, `displayName` from `../catalog`; `BikeContext`, `FitState` from `../fitment`; `encrypt/decrypt` (Task 2); `db`, tables (Task 1).
- Produces, from `index.ts`:
  - `ORDER_STATUSES`, `type OrderStatus`, `canMove(from: OrderStatus, to: OrderStatus, actor: "customer" | "client"): boolean`
  - `orderNumber(random: Uint8Array, production: boolean): string`
  - `normalisePhone(raw: string): string` (strips spaces, dashes, a leading `+91`, `91` when 12 digits, or `0` when 11 digits)
  - `orderFormSchema` (Zod: `name` 2–60, `phone` via `normalisePhone` then `/^[6-9]\d{9}$/`, `line1`, `city`, `state`, `pincode` as in the existing `addressSchema`, `note` optional ≤ 300); `checkOrderForm(input: Record<string, unknown>): { ok: true; data: OrderForm } | { ok: false; errors: FieldErrors }`
  - `type RequestLine = { partNo: string; name: string; qty: number; fit: FitState }`; `linesFromCart(cart: CartLine[], bike: BikeContext | null): RequestLine[]` (merges lines of the same part across sellers, caps qty at `MAX_QTY`, drops unknown parts)
  - `customerWhatsAppUrl(number: string, order: { number: string; name: string; bike: string | null; lines: RequestLine[]; link: string }): string` (`https://wa.me/<digits>?text=…`; first name only; shows at most 15 lines then "and N more: <link>"; total URL ≤ 1,800 chars)
  - `clientWhatsAppUrl(phone: string, name: string, orderNumber: string): string` (greeting for the client to send to the customer)
- Produces, from `store.ts` (all server-only, decrypt on read):
  - `createOrder(input: { email: string; form: OrderForm; bike: SavedBike | null; lines: RequestLine[] }): Promise<{ ok: true; id: string; number: string } | { ok: false; reason: "too-many-new" | "empty" }>` (checks the 5-new limit and non-empty lines in one transaction)
  - `ordersFor(email: string)`, `orderForCustomer(id: string, email: string)` (null if not theirs), `lastAddress(email: string)` (decrypted form defaults or null)
  - `listOrders(status?: OrderStatus)`, `orderById(id: string)` (admin reads)
  - `moveOrder(id: string, to: OrderStatus, actor: "customer" | "client", email?: string): Promise<boolean>`, `saveQuote(id: string, quoteRupees: number | null, clientNote: string): Promise<void>` (rupees → paise, integer, 0 < x ≤ 1,000,000)

- [ ] **Step 1:** Write failing tests in `orders.test.ts` for: `canMove` (client: `new→quoted`, `dispatched→confirmed` true; `done→new` and `cancelled→new` false; customer `new→cancelled` true, `quoted→cancelled` false); `orderNumber` with fixed bytes gives `/^SOD-[2-9A-HJKMNP-Z]{6}$/` in production and a `TEST-` prefix otherwise; `normalisePhone` for `"+91 98765 43210"`, `"098765-43210"`, `"9876543210"` → `"9876543210"`, and `"12345"` stays invalid after `checkOrderForm`; `linesFromCart` merges the same part from two sellers and caps at `MAX_QTY`; `customerWhatsAppUrl` with 30 lines stays ≤ 1,800 chars and mentions the link, never contains the phone digits, and a name like `Ravi & Co #1 😀` decodes back unchanged from the `text` parameter.
- [ ] **Step 2:** `pnpm test orders` → FAIL.
- [ ] **Step 3:** Implement `index.ts`. Use the existing `addressSchema` field rules rather than re-inventing them (import its field validators or copy the patterns exactly); the old `payment` field is dropped.
- [ ] **Step 4:** `pnpm test orders` → PASS.
- [ ] **Step 5:** Implement `store.ts` against Drizzle. Encrypt `phone` and `address` (address stored as one JSON string of `line1, city, state, pincode`). Keep it thin: no logic that is not a query. The DB paths are covered by the E2E in Task 10.
- [ ] **Step 6:** `pnpm typecheck`. Commit: `git add apps/web/src/server/orders && git commit -m "Add order logic and storage"`

### Task 4: Sign-in
**Owner input needed first:** a Google OAuth client (web) with redirect URI `<site>/api/auth/callback/google`, and `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_EMAILS` in `.env.local`.

**Files:** Create `apps/web/src/server/auth/index.ts` (pure helpers), `apps/web/src/server/auth/auth.test.ts`, `apps/web/src/auth.ts` (Auth.js config), `apps/web/src/app/api/auth/[...nextauth]/route.ts`, `apps/web/src/lib/user.ts`; Modify `apps/web/package.json`

**Interfaces:**
- Produces: `isAdmin(email: string | null | undefined, list: string | undefined): boolean` (case-insensitive match against a comma-separated list; empty list means nobody), `testLoginAllowed(env: { E2E_LOGIN?: string; VERCEL_ENV?: string }): boolean` (true only when `E2E_LOGIN === "1"` and `VERCEL_ENV !== "production"`); `currentUser(): Promise<{ email: string; name: string } | null>` and `requireAdmin(): Promise<{ email: string }>` (calls `notFound()` if not an admin) in `lib/user.ts`; the Auth.js exports `auth`, `signIn`, `signOut`, `handlers` in `src/auth.ts`.

- [ ] **Step 1:** Read `node_modules/next/dist/docs` for route handlers and cookies in this Next.js version, then check that `next-auth@beta` supports Next 16.5 and React 19.3 (peer dependencies). If it does not, stop and use Google OAuth directly (`arctic` plus a signed `httpOnly` cookie) behind the same `currentUser`/`signIn`/`signOut` interface; tell the owner.
- [ ] **Step 2:** Write tests for `isAdmin` (`" A@x.com , b@x.com"` matches `"a@X.com"`; `undefined` and `""` list → false; null email → false) and `testLoginAllowed` (production → false even with `E2E_LOGIN=1`).
- [ ] **Step 3:** `pnpm test auth` → FAIL; implement; → PASS.
- [ ] **Step 4:** Configure Auth.js: Google provider, JWT sessions, session carries `email` and `name`. Add a Credentials provider (email field only) registered only when `testLoginAllowed(process.env)`.
- [ ] **Step 5:** Manual check: `pnpm dev`, sign in with a Google account at `/api/auth/signin`, confirm `currentUser()` returns the email (temporary log in a scratch page; remove it). Commit: `git add apps/web/src apps/web/package.json apps/web/pnpm-lock.yaml && git commit -m "Add Google sign-in"`

### Task 5: Hide prices
**Files:** Modify `apps/web/src/components/part-card.tsx`, `apps/web/src/components/summary.tsx`, `apps/web/src/app/parts/[slug]/page.tsx`, `apps/web/src/app/cart/page.tsx`, `apps/web/src/features/diagram/viewer.tsx`, `apps/web/src/features/kit/basket.tsx`, `apps/web/src/app/bike/[configId]/service-kit/page.tsx`, `apps/web/src/app/layout.tsx`, `apps/web/src/lib/strings.ts`, `apps/web/tests/shop.spec.ts`

**Interfaces:** Consumes `SHOW_PRICES` (Task 1).

- [ ] **Step 1:** Write an E2E test in `tests/shop.spec.ts`: with prices off (the default), the part page, a category list, the cart and the service kit contain no `₹`, no "Demo price", no "TEST-Seller", and the demo bar says orders are requests, not sales.
- [ ] **Step 2:** Run `pnpm e2e` for that test → FAIL.
- [ ] **Step 3:** Gate every price, MRP, saving, delivery-fee, total and seller-name display on `SHOW_PRICES`. In the cart, drop the per-seller section headings and render one list; the "Add to cart" and offer picker keep working (the offer's seller stays in the cookie line, unused). Replace the layout's demo bar text and the footer `demo` string with request-mode copy (e.g. "Prices are quoted when you send an order request."). Rename the cart's "Checkout" button to "Send order request" and the buy-bar "Buy now" accordingly. Keep the code paths so flipping `NEXT_PUBLIC_PRICES=on` restores today's behaviour.
- [ ] **Step 4:** `pnpm e2e` → the new test passes; update any old assertion that looked for prices. `pnpm typecheck`. Commit: `git add -A apps/web/src apps/web/tests && git commit -m "Hide prices until real ones exist"`

### Task 6: Email notifier
**Owner input needed first:** a Resend key and the client's email(s) for `ORDER_ALERT_EMAILS`.

**Files:** Create `apps/web/src/server/notify/index.ts`, `apps/web/src/server/notify/notify.test.ts`

**Interfaces:**
- Consumes: `RequestLine` (Task 3).
- Produces: `sendEmail(msg: { to: string[]; subject: string; text: string }): Promise<boolean>` (POST to `https://api.resend.com/emails` with `fetch`; returns false and logs only the HTTP status on any failure or missing key; never throws); `newOrderAlert(o: { number: string; bike: string | null; lines: RequestLine[]; link: string }): { subject: string; text: string }`; `customerConfirmation(o: { number: string; link: string }): { subject: string; text: string }`.

- [ ] **Step 1:** Tests: `newOrderAlert` subject is `New order SOD-AB23CD: 3 parts` style and the text contains the link and each part number but no phone or address fields (the function does not receive them); `sendEmail` with `fetch` stubbed to reject returns false; with no `RESEND_API_KEY` returns false without calling `fetch`.
- [ ] **Step 2:** `pnpm test notify` → FAIL; implement; → PASS.
- [ ] **Step 3:** Commit: `git add apps/web/src/server/notify && git commit -m "Add email notifier"`

### Task 7: Customer checkout and success
**Files:** Modify `apps/web/src/app/checkout/page.tsx`, `apps/web/src/features/checkout/form.tsx`, `apps/web/src/app/actions.ts`, `apps/web/src/app/checkout/success/[orderId]/page.tsx`, `apps/web/src/server/checkout/index.ts`, `apps/web/src/lib/session.ts`, `apps/web/src/lib/strings.ts`; Delete the demo order code (`demoOrder`, `parseOrder`, `PAYMENT_METHODS`, `COOKIE.order`, `lastOrder`)

**Interfaces:**
- Consumes: `currentUser`, `signIn` (Task 4); `checkOrderForm`, `linesFromCart`, `createOrder`, `lastAddress`, `customerWhatsAppUrl`, `orderForCustomer` (Task 3); `sendEmail`, `newOrderAlert`, `customerConfirmation` (Task 6).
- Produces: server action `placeOrder(previous: CheckoutState, form: FormData): Promise<CheckoutState>` where `CheckoutState = { errors: FieldErrors; values: Record<string,string>; message?: "too-many-new" | "empty" }`; the success route stays `/checkout/success/[orderId]` but now takes the order **id** (uuid) and reads it with `orderForCustomer`.

- [ ] **Step 1:** Write the E2E in `tests/orders.spec.ts` (uses the test login from Task 4; runs against the dev Supabase): add a part, open `/checkout` signed out → "Continue with Google" shown and the cart still holds the part; sign in with the test login → form shown with name pre-filled; submit with a bad phone → error on the phone field; submit valid → URL matches `/checkout/success/` and the page shows `TEST-SOD-` and a "Send on WhatsApp" link whose `href` starts with `https://wa.me/` and contains the part number but not the phone; placing six orders in a row → the sixth shows the limit message; clicking submit twice quickly creates one order.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Rewrite the checkout page (server component): empty cart → `redirect("/cart")`; not signed in → a sign-in card (Google button via a server action calling `signIn("google", { redirectTo: "/checkout" })`); signed in → the form with defaults from `lastAddress` or the Google name. Remove payment, price summary and the demo notice. Show the cart as a plain parts list (name, part number, qty, fit chip).
- [ ] **Step 4:** Rewrite `placeOrder`: re-check the session, run `checkOrderForm`, build lines with `linesFromCart(await cartLines(), bikeContext(await savedBike()))`, call `createOrder`, then (after it succeeds) `sendEmail` to `ORDER_ALERT_EMAILS` and to the customer without awaiting failure, delete the cart cookie, `redirect` to the success page. `createOrder`'s `reason` maps to `message`. Nothing from the form is logged.
- [ ] **Step 5:** Rewrite the success page: order number, status "Request sent", what happens next ("We'll message you with price and availability"), the large **Send on WhatsApp** button (`customerWhatsAppUrl` with `ORDER_WHATSAPP`; if the env is missing, hide the button), link to My orders and "Find another part". 404 if the order is not the signed-in customer's.
- [ ] **Step 6:** Use `/impeccable` for the layout (new surface inside the existing Redline world; phone first, targets ≥ 48 px, all states: loading, error, overlong names, 30 lines). Run `impeccable detect` on the changed files and fix findings.
- [ ] **Step 7:** `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm e2e` → all pass. Commit: `git add -A apps/web/src apps/web/tests && git commit -m "Turn checkout into an order request"`

### Task 8: My orders and reorder
**Files:** Create `apps/web/src/app/account/orders/page.tsx`, `apps/web/src/app/account/orders/[id]/page.tsx`; Modify `apps/web/src/app/actions.ts` (`reorder`, `cancelOrder`), `apps/web/src/components/header.tsx`, `apps/web/src/lib/strings.ts`, `apps/web/tests/orders.spec.ts`

**Interfaces:** Consumes `ordersFor`, `orderForCustomer`, `moveOrder` (Task 3), `currentUser` (Task 4). Produces `reorder(form: FormData)` (puts the order's lines into the cart cookie using `addLine` with each part's best offer seller, then redirects to `/cart`) and `cancelOrder(form: FormData)`.

- [ ] **Step 1:** Extend `orders.spec.ts`: after an order, `/account/orders` lists it with its status; the detail page shows parts, quote and the client's note once set; "Reorder" lands on `/cart` with the parts; "Cancel request" works while `new` and is absent after the status changes; a second signed-in user opening the first user's order URL gets the 404 page.
- [ ] **Step 2:** Run → FAIL; implement both pages (signed-out visitors get the sign-in card) and the two actions; add a "My orders" entry in the header menu (signed in) and a "Sign in" entry (signed out).
- [ ] **Step 3:** `/impeccable` pass for the two pages, `impeccable detect`, then `pnpm e2e` → PASS. Commit: `git add -A apps/web/src apps/web/tests && git commit -m "Add My orders with reorder and cancel"`

### Task 9: Client's phone inbox
**Files:** Create `apps/web/src/app/admin/layout.tsx` (calls `requireAdmin`, `robots: noindex`, links the manifest), `apps/web/src/app/admin/orders/page.tsx`, `apps/web/src/app/admin/orders/[id]/page.tsx`, `apps/web/src/app/admin/manifest.ts`, `apps/web/public/admin-icon.png` (generated from the existing app icon); Modify `apps/web/src/app/actions.ts` (`setOrderStatus`, `saveOrderQuote`), `apps/web/src/lib/strings.ts`, `apps/web/tests/orders.spec.ts`

**Interfaces:** Consumes `listOrders`, `orderById`, `moveOrder`, `saveQuote`, `clientWhatsAppUrl` (Task 3), `requireAdmin` (Task 4). Both server actions call `requireAdmin()` themselves (the layout alone does not protect actions).

- [ ] **Step 1:** Extend `orders.spec.ts` with a client login (test login, email in `ADMIN_EMAILS`): list shows the new order first; detail shows decrypted phone and address, a `tel:` link, a `wa.me` link to the customer, per-line fit chips (a "Doesn't fit" line is visibly marked); tapping "Quoted" with a quote of 1250 and a note changes the status and the customer's detail page now shows `₹1,250` and the note; a non-admin gets the 404 page on `/admin/orders`; calling the actions as a non-admin fails.
- [ ] **Step 2:** Run → FAIL; implement. List page: status filter chips, large rows (name, bike, parts count, age in IST, status), newest `new` first. Detail page: order header, **Call** and **WhatsApp customer** buttons at the top (thumb reach), address with a copy button (existing `CopyButton`), parts list, status buttons (only states `canMove(..., "client")` allows), quote input in rupees and a note textarea with one Save button.
- [ ] **Step 3:** `/impeccable` pass (phone first; no animation); `impeccable detect`; `pnpm e2e` → PASS. Verify on a real phone width (360 px) with the Playwright mobile project. Commit: `git add -A apps/web/src apps/web/public apps/web/tests && git commit -m "Add the client's phone order inbox"`

### Task 10: Docs, cleanup, full check
**Files:** Modify `CLAUDE.md`, `docs/dev/05-business-logic.md`, `docs/dev/06-data-schema.md`, `docs/dev/10-build-plan.md`, `docs/decisions/001-gt650-demo-slice.md` (status line only); Create `docs/decisions/005-order-requests.md`, `apps/web/.env.example` (complete the list)

- [ ] **Step 1:** Write decision 005 (request-for-quote instead of checkout, Google sign-in instead of OTP for now, email plus WhatsApp link instead of the WhatsApp API, price flag, costs). Update CLAUDE.md "Commands" (there is now a database; `pnpm db:generate`, `pnpm db:migrate`) and its "Open decisions"; update docs/dev 05 §5-7 and §10-11, 06 and 10 to say what is built and what remains (Razorpay, OTP, Shiprocket, WhatsApp API, seller portal).
- [ ] **Step 2:** `pnpm test && pnpm typecheck && pnpm lint && pnpm build && pnpm e2e` → all pass. Run `/impeccable audit` on checkout, success, account and admin pages and fix material findings.
- [ ] **Step 3:** Deploy to a Vercel preview with the env values from the spec; place one real test order from a phone; confirm the email arrives, the WhatsApp button opens the right chat, and the client's page works from the home screen. Commit: `git add -A && git commit -m "Document order requests"` (review `git status` first so no `.env` file is staged).

---

## Self-review
- **Spec coverage:** customer flow (Tasks 5, 7, 8), client flow and statuses (3, 9), data and encryption (1, 2, 3), cart and price flag (5), notifications (6, 7), safety limits and test login (3, 4, 7), costs and owner inputs (task headers, 10). Gaps: none.
- **Known shortcuts:** the client sees new orders by email, not push; the phone page is a home-screen web app, not installable-with-notifications. The customer's phone is unverified. Orders have no retention rule yet (lawyer). Quote is a single total, not per line.
