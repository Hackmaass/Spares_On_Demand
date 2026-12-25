# 03 — Sitemap and routes

Three areas share one design system and one codebase: **Storefront** (customers), **Seller portal**, **Admin** (catalogue + operations). They are route groups inside **one Next.js app** (`apps/web`), deployed together. This is deliberate for a solo operator (see [08-architecture](08-architecture.md)).

**Solo shortcut for the first sellers:** with 2–5 distributors you can manage their offers yourself from admin (CSV upload on their behalf). The seller portal's offers and order pages are still built, but sellers' self-service onboarding and catalogue requests wait until there are more sellers than you can handle by hand.

Slug rule: readable slug + stable id where needed, so renames don't break links (`/parts/575139-f-oil-filter` resolves by part number; `/bikes/classic-350-j/2023`).

## 1. Storefront

| Route | Page | Spec | Mode | Phase |
|---|---|---|---|---|
| `/` | Home | [04 §1](04-page-specs.md#1-home) | Persuade | MVP |
| `/search?q=` | Search results | §2 | Operate | MVP |
| `/bikes` | All RE models (by platform) | §3 | Operate | MVP |
| `/bikes/[model]` | Model hub (years, configs, popular parts) | §3 | Persuade/Operate | MVP |
| `/bikes/[model]/[year]` | Year landing → picks config | §3 | Operate | MVP |
| `/bike/[configId]` | **Bike page** (spec sheet, service kit, category tree, diagrams entry) | §4 | Operate | MVP |
| `/categories` | Category tree | §5 | Operate | MVP |
| `/c/[category]` | Category listing (all bikes) | §5 | Operate | MVP |
| `/accessories/[id]` | Performance accessory (third-party, any make) | §5 | Operate | MVP |
| `/c/[category]/[configId]` | Category listing for a bike (SEO page per bike × category) | §5 | Operate | MVP |
| `/parts/[partSlug]` | **Product (part) page** | §6 | Operate | MVP |
| `/bike/[configId]/diagrams` | Diagram groups | §7 | Operate | MVP |
| `/bike/[configId]/diagrams/[figureId]` | **Diagram viewer** (`?h=12` = selected hotspot) | §7 | Operate | MVP |
| `/bike/[configId]/service-kit` | Service kit builder (`?km=15000`) | §8 | Operate | MVP |
| `/kits/[kitSlug]` | Kit / bundle page | §8 | Operate | MVP |
| `/garage` | My Garage | §9 | Operate | MVP |
| `/about` | Who we are: shop photos, how an order works, contact. Photo slots live in `src/server/about`; linked from the footer, in the sitemap and indexed like the rest of the site (production only); empty slots show "Photo coming soon" until a file is in `public/about/` (owner's call, 2026-12-21: no longer held back for photos) | n/a | Persuade | MVP |
| `/garage/add` | Add-bike flow (plate / VIN / pick) | §9 | Operate | MVP (plate: phase 2) |
| `/cart` | Cart | §10 | Operate | MVP |
| `/checkout` | Checkout (address → delivery → payment, one page) | §11 | Operate | MVP |
| `/checkout/success/[orderId]` | Order placed | §11 | Operate | MVP |
| `/login` | OTP login (phone) | §12 | Operate | MVP |
| `/account` | Account home | §12 | Operate | MVP |
| `/account/orders` · `/account/orders/[id]` | Orders, order detail + tracking + return | §13 | Operate | MVP |
| `/account/orders/[id]/return` | Return/replace request | §13 | Operate | MVP |
| `/account/addresses` | Addresses | §12 | Operate | MVP |
| `/account/wishlist` | Wishlist | §12 | Operate | Phase 2 |
| `/track` | Track order without login (order no. + phone) | §13 | Operate | MVP |
| `/sellers/[sellerSlug]` | Seller profile (ratings, policies) | §14 | Operate | Phase 2 |
| `/help`, `/help/[topic]` | Help centre incl. "How to find your chassis number" | §15 | Read | MVP |
| `/policies/[slug]` | Returns, shipping, privacy, terms, genuine-parts policy | §15 | Read | MVP |
| `/articles`, `/articles/[slug]` | Guides / troubleshooting (SEO) | §15 | Read | Phase 2 |
| `/sell` | "Sell with us" landing for distributors | §16 | Persuade | MVP (simple) |

## 2. Seller portal (`/seller/*`, sellers only)

| Route | Page | Phase |
|---|---|---|
| `/seller` | Dashboard: orders to ship, low stock, payouts due | MVP |
| `/seller/offers` | Offers table (part, price, MRP, stock, dispatch days) + bulk CSV upload | MVP |
| `/seller/offers/upload` | CSV upload with match report (matched / unmatched / suggestions) | MVP |
| `/seller/orders` · `/seller/orders/[id]` | Accept → pack → label (via Shiprocket) → handover | MVP |
| `/seller/returns` | Return requests, accept/inspect | MVP |
| `/seller/payouts` | Settlements, commission, GST/TCS statements | MVP (read-only) |
| `/seller/catalog-requests` | Suggest a missing part / fitment | Phase 2 |
| `/seller/profile` | Business, GST, bank, pickup addresses, genuine-proof documents | MVP |

## 3. Admin (`/admin/*`, staff only, role-based)

| Route | Page | Phase |
|---|---|---|
| `/admin` | Ops dashboard: orders by state, SLA breaches, "didn't fit" returns | MVP |
| `/admin/vehicles` | Platform → model → config tree editor, colours, photos | MVP |
| `/admin/vin-patterns` | VIN pattern table, confidence, unknown-VIN queue | MVP |
| `/admin/parts` · `/admin/parts/[id]` | Part master: base/revision, role, origin, specs, images, supersessions, cross-refs | MVP |
| `/admin/fitment` | Fitment rows: filter by part/config, bulk edit, **review queue (two-person rule)** | MVP |
| `/admin/figures` · `/admin/figures/[id]` | **Diagram editor**: upload image, place hotspots, link rows to parts, config applicability | MVP |
| `/admin/kits` | Kits and service-kit templates (role lists by km interval) | MVP |
| `/admin/categories` | Category tree + role mapping | MVP |
| `/admin/search` | Synonyms, redirects, zero-result query log | MVP |
| `/admin/sellers` | Onboarding, KYC/GST, genuine-proof verification, commission plans | MVP |
| `/admin/orders` · `/admin/orders/[id]` | Order ops, refunds, cancellations | MVP |
| `/admin/returns` | Returns + "didn't fit" triage (links to fitment row) | MVP |
| `/admin/content` | Banners, announcement bar, help/policy pages | MVP |
| `/admin/users` | Customer lookup (masked PII), staff roles | MVP |

## 4. SEO surface

**As built (2026-12-17):** only the live production deploy is indexed (`VERCEL_ENV=production`, see `src/lib/seo.ts`); previews, local runs and tests are `noindex` and `robots.txt` disallows everything. `/sitemap.xml` and `/robots.txt` are generated by `src/app/sitemap.xml`, `src/app/sitemap/[file]` and `robots.ts` from `src/server/seo` (since 2026-12-25 `/sitemap.xml` is an index of one file per kind of page: `/sitemap/pages.xml`, `bikes`, `diagrams`, `accessories`, `parts`; ~9,600 URLs, the test fails at 50,000 in one file). Private pages (cart, checkout, orders, garage, search, service kit, admin, staff) set `noindex` through `PRIVATE`. Canonical is each page's own path without its query string, except an accessory type's list and its further pages (`?type=`, `&page=`), which are pages of their own. Part and accessory pages carry `Product` (no `Offer` while the shop quotes, decisions 005 and 014); every page with a breadcrumb carries `BreadcrumbList` (`src/components/crumbs.tsx`). The picture on a shared link is `src/app/opengraph-image.png`, or the product's own on an accessory. `SITE_URL` sets the origin; the fallback is `https://www.sparesondemand.com`. The list below is the longer-term target.

- Indexable: home, `/bikes/*`, `/bike/[configId]`, `/c/[category]/[configId]`, `/parts/*`, `/kits/*`, help, policies, articles
- Not indexed: search, cart, checkout, account, garage, seller, admin
- Structured data: `Product` + `Offer` (price, availability) on part pages; `BreadcrumbList` everywhere; `FAQPage` on help
- Sitemaps generated nightly, split by type (parts, bike × category)
- Canonical: the category × bike page is canonical; filter params use `noindex,follow`
- Title pattern: `Oil Filter 575139/F for Interceptor 650 | Genuine RE | Spares on Demand`
