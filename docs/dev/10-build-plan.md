# 10 — Build plan (solo, in order)

**Update (2026-12-16):** orders now go straight to WhatsApp with no database ([decision 006](../decisions/006-whatsapp-only-orders.md)); the saved-order parts below are built but switched off.

**Update (2026-12-15):** the storefront now takes order requests with no prices ([decision 005](../decisions/005-order-requests.md)): Supabase-ready Postgres schema and migration, no customer login (device cookie; Google for the owner only), My orders, and a phone inbox at `/admin/orders`. Still not built: CI, deploy, payments, OTP, Shiprocket, seller portal, the rest of M1.

**Where we were (2026-12-09):** a demo storefront for 12 bikes exists, in Boodmo's layout ([decision 002](../decisions/002-multi-bike-boodmo-layout.md)). It ran ahead of M0 and M1: no database, CI, deploy, staff login or admin yet.

Each milestone ends in something usable. Order follows the dependency chain: **data → fitment → catalogue UI → commerce → operations**. Rough sizing assumes one developer working with Claude Code.

## M0. Foundation (≈1 week)
- `git init` + a private GitHub repo (CI, Renovate and Vercel previews all depend on it)
- Monorepo, Next.js app, Tailwind + Radix, Drizzle + Supabase (local + staging + prod), Sentry, PostHog, CI, Vercel previews (Vercel **Pro**, Supabase **Pro**; see [08 §2](08-architecture.md))
- Run `/impeccable hooks on` once the app is scaffolded, so the design detector runs automatically after every UI edit
- `CLAUDE.md` / `AGENTS.md` (done), `.env.example`
- Staff login (Google) + roles; audit log helper
- **Done when:** a preview URL deploys from a PR with CI green

### Start these on day 1 (only you can do them, and approvals take weeks)
Requirements change; confirm each with the provider.
- [ ] **Business entity + bank account + GST registration**, as an e-commerce operator (needed to collect TCS from sellers). Ask a CA
- [ ] **DLT registration** (TRAI) for SMS: entity, sender ID, OTP and order templates. MSG91 can't send OTPs in India without it
- [ ] **WhatsApp Business:** Meta business verification + a WhatsApp provider (Gupshup/Interakt) + template approvals
- [ ] **Razorpay:** account KYC, then activation of marketplace payouts (Route) and COD settings
- [ ] **Shiprocket:** account KYC, pickup addresses for each seller
- [ ] **Domain** + business email
- [ ] **Lawyer:** terms, privacy policy (DPDP), seller agreement, and the RE-diagram question

## M1. Catalogue core + admin (≈3 weeks) ← most important
- Schema §1–2 ([06](06-data-schema.md)); seed with synthetic data
- `src/server/bike` (candidates, next question, VIN decode) + `src/server/fitment` with the full test suite
- Admin: vehicle tree, part editor, supersession, CSV imports (parts, fitment), **fitment review queue (two-person rule)**, VIN patterns + unknown queue
- **Admin diagram editor** (hotspots)
- **Done when:** the real distributor data for the MVP platforms is loaded and the mechanic's 50-pair golden set passes

## M2. Design world + storefront browse (≈3 weeks)
- **First `/impeccable` session:** new world on the **home page** with the user → direction contract → build → finish review → **DESIGN.md written** ([02 §10](02-ux-guidelines.md))
- Header, bike chip, bike picker, garage (cookie), home, bikes pages, bike page, category listing, search (Postgres FTS + synonyms + part-no redirect), **product page**, diagram viewer, service kit
- SEO: metadata, structured data, sitemaps
- **Done when:** a visitor can identify the bike and find any MVP part three ways (search, category, diagram) with correct fitment; Lighthouse budgets met

## M3. Commerce (≈3 weeks)
- OTP login, addresses, cart (server + guest merge), checkout quote, Razorpay (UPI/cards/COD/partial COD), webhooks, reconciliation
- Offers: admin CSV upload on sellers' behalf, buy box, pincode ETA (Shiprocket serviceability)
- Orders: state machine, shipments per seller, Shiprocket labels/tracking, WhatsApp/SMS notifications, invoices (PDF)
- Account: orders, tracking, cancel, returns, `/track`
- **Done when:** a real test order goes from cart to delivered to returned to refunded in staging with test-mode providers

## M4. Seller portal + ops (≈2 weeks)
- Seller login, dashboard, offers (view/edit/CSV), orders (accept → label → handover), returns, settlements (read-only)
- Admin ops: orders, returns triage → fitment review, sellers, banners, synonyms, zero-result log
- Cron: SLA, nightly jobs, settlement batch
- **Done when:** a distributor can run their own day in the portal without calling you

## M5. Launch hardening (≈1–2 weeks)
- `/impeccable audit` + `polish` on every customer page; `critique` on bike picker, product page, checkout
- Legal pages (CA + lawyer reviewed), DPDP flows (consent, export/delete), security pass (`/security-review`), load test on search + product pages
- Backups restore drill; runbooks in [11](11-solo-operations.md)
- **Soft launch:** a few cities, a few sellers, invite-only coupon

## After launch (by signal, not by date)
Number-plate lookup · reviews with photos · wishlist · coupons · workshop accounts · UCE/other platforms · colour body panels · articles · PWA install prompt → Expo Android app · Meilisearch (if needed)
