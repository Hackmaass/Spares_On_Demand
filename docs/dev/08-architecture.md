# 08 — Architecture (built for one person to run)

**Constraint (user, 2026-12-08): one person builds and operates this.** Every choice below favours *fewer moving parts*, *managed services*, and *one codebase*, over theoretical scale. Things to add later are named, with the signal that should trigger them.

## 1. The shape

```
                ┌──────────────── one Next.js app (apps/web) ────────────────┐
 Browser ──────▶│  Storefront pages   Seller portal   Admin   /api/v1 (REST) │◀──── Android app (later)
                │         └──────────── src/server (domain logic) ───────────┘│
                └──────────────┬──────────────────────────┬──────────────────┘
                               │                          │
                     Supabase (Mumbai)              External services
                     · Postgres (data, search,      · Razorpay (payments, refunds, payouts)
                       job queue)                   · Shiprocket (shipping, labels, tracking)
                     · Storage (images, diagrams)   · MSG91 (OTP SMS) · WhatsApp BSP (Gupshup/Interakt)
                     · Daily backups (+ nightly     · Sentry (errors) · PostHog (analytics)
                       dump to storage)
                                                    · Resend (email)
 Hosting: Vercel (region bom1 Mumbai): web, API, cron
```

**One deployable. One database. No servers to patch.**

## 2. Stack decisions

| Need | Choice | Why for a solo operator | Upgrade when… |
|---|---|---|---|
| Web + API | **Next.js (App Router) + TypeScript**, one app | Pages, server actions, REST routes and cron in one place; huge ecosystem; AI tools know it well | — |
| Hosting | **Vercel** (Mumbai region) | Git push = deploy, preview URL per branch, rollback in one click, zero ops | Bill > ~₹15k/month → consider a container on Railway/Fly |
| Database | **Supabase Postgres** (Mumbai) | Managed, daily backups, web table editor as an emergency admin, storage in the same account | Order volume makes losing up to a day of data unacceptable → turn on the PITR add-on |
| ORM / migrations | **Drizzle** with `postgres-js`, connecting through the **Supabase transaction pooler** (port 6543) with `prepare: false` | Typed SQL, plain SQL migrations in git, no runtime magic; the pooler stops short-lived serverless functions from running out of DB connections | — |
| Search | **Postgres full-text + `pg_trgm`** (typo tolerance) + a synonyms table | No extra service; good enough for tens of thousands of parts | Search p95 > 300 ms or relevance complaints → Meilisearch Cloud (index design in [05 §3](05-business-logic.md) stays the same) |
| Background jobs | **Postgres `job` table** + Vercel Cron hitting `/api/cron/*` every minute | No queue server; jobs are visible as rows; retries are columns | > ~10k jobs/day or long jobs → Inngest or Trigger.dev |
| Cache | CDN for drawings, pictures and files; pages are made per visitor (bike, cart) and not cached ([022](../decisions/022-hosting-usage.md)) | No Redis to run | Hot DB reads hurt → Upstash Redis |
| Files | **Supabase Storage** + Next/Image optimisation | Same account, signed URLs for seller documents | Egress costs → Cloudflare R2 |
| Auth | **Own phone OTP** (MSG91) + DB sessions; staff via Google login (Auth.js) | Indian phone-first; tiny code; no auth vendor lock-in | — |
| UI | **Tailwind CSS + Radix primitives**, tokens from DESIGN.md | Accessible primitives; tokens keep the look consistent across three areas | — |
| Validation | **Zod** schemas shared by forms, server actions and `/api/v1` | One definition, used everywhere | — |
| Errors / logs | **Sentry** (errors + performance), Vercel logs | Alerts to your phone | — |
| Analytics | **PostHog** (events, funnels, session replay with masking) | One tool instead of three | — |
| Email | **Resend** | Simple API | — |
| Android (later) | **PWA first** (installable, works today), then **Expo (React Native)** sharing types and the `/api/v1` client | Expo lets one TypeScript person ship Android; PWA costs nothing | — |

### Plans and running cost (check the current price pages before signing up)

| Service | Plan needed | Why | Approx. cost (2026) |
|---|---|---|---|
| Vercel | **Pro** (1 seat) | Hobby is for non-commercial use only and allows cron **once a day**; the job runner needs per-minute cron | ~$20/month + usage |
| Supabase | **Pro** | No pausing, daily backups (7 days), more compute | ~$25/month (includes $10 compute credit) |
| Supabase PITR | Add-on, **not at launch** | 7-day point-in-time restore | +$100/month; add when volume justifies it. Until then: nightly `pg_dump` job to storage |
| Sentry, PostHog, Resend | Free tiers to start | Generous free quotas | $0 to start |
| Razorpay, Shiprocket, MSG91, WhatsApp BSP | Pay per use | Per transaction / shipment / SMS / conversation | Variable |
| Domain | — | — | ~₹1–2k/year |

Fixed platform cost at launch: about **$45/month** plus per-use fees.

Deliberately **not** used: microservices, Kubernetes, separate API service, GraphQL, Redis, Kafka, multi-repo, a CMS (help and policy pages are MDX in git; banners are a small admin table).

## 3. Repository layout (one repo, organised by feature)

```
/                         CLAUDE.md, AGENTS.md, PRODUCT.md, DESIGN.md (after first build), docs/
apps/web/
  src/app/
    (store)/              storefront routes (see 03-sitemap-routes)
    (seller)/seller/      seller portal
    (admin)/admin/        admin
    api/v1/               public REST API (Android, partners): thin wrappers over src/server
    api/webhooks/         razorpay, shiprocket, whatsapp
    api/cron/             job runner, reconciliation, sitemaps, reindex
  src/server/             ALL business logic, no React here
    bike/                 candidate sets, VIN decode, next-question
    fitment/              fitment engine (+ tests)
    search/               query parsing, part-no normalisation, ranking
    catalog/              parts, roles, supersession, kits, figures
    offers/               offers, buy box, CSV import
    cart/  checkout/  orders/  returns/  payouts/
    notify/               WhatsApp/SMS/email templates + sender
    jobs/                 job table runner + handlers
    auth/                 OTP, sessions, roles
    db/                   drizzle schema, migrations, seed
  src/components/         shared UI (design-system components)
  src/features/           page-level UI per feature (bike-picker, diagram-viewer, cart…)
  src/lib/                small utilities (money, dates, i18n)
  tests/                  e2e (Playwright)
packages/                 (later) api-client + types for the Expo app
```

Rules:
- `src/server/*` never imports from `src/app` or React; pages and `/api/v1` both call it. That's what lets Android reuse everything
- One folder per feature; a feature's server logic, tests and UI are easy to find by name
- Money is always integer paise; time is always UTC in the DB, IST in the UI

## 4. Environments

| Env | What | Data |
|---|---|---|
| Local | `pnpm dev` + Supabase local (Docker) or a dev project | Seed script (fake bikes/parts, clearly synthetic) |
| Preview | Vercel preview per branch | Shared staging DB |
| Production | Vercel prod | Supabase prod (daily backups + nightly dump; PITR later) |

Secrets live only in Vercel and Supabase env settings; `.env.example` lists names without values. Razorpay, Shiprocket and MSG91 use **test mode** outside production.

## 5. Security essentials
- Row-level checks in `src/server` (a seller only sees their own offers and orders); Postgres RLS on as a second line for Supabase-exposed tables
- Webhooks: signature verification (Razorpay HMAC, Shiprocket token), idempotent handlers
- PII: VIN and phone stored encrypted (pgcrypto), masked in admin by default; PostHog masking on inputs; no PII in URLs or logs
- Lookup hashes of PII (`phone_hash`, `vin_hash`, `to_hash`) are **keyed HMAC-SHA256 with a server-side secret** (`PII_HASH_KEY`), never plain sha256: a 10-digit phone number or a VIN can be brute-forced from a plain hash in minutes
- Rate limits on OTP, login and search (Postgres-based token bucket; Upstash later if needed)
- Dependency updates: Renovate weekly, auto-merge patch versions when CI is green
- Backups: Supabase daily backups + a nightly `pg_dump` to a separate storage bucket (PITR add-on later); a monthly restore test is on the ops checklist ([11](11-solo-operations.md))

## 6. Scaling path (only when the signal appears)

| Signal | Step |
|---|---|
| Search slow or weak | Meilisearch Cloud |
| Many jobs / long jobs | Inngest / Trigger.dev |
| DB CPU > 70% sustained | Supabase compute upgrade (one click), then read replica for catalogue reads |
| Admin needs outgrow custom pages | Keep custom: diagram editor and fitment review are core |
| Second developer joins | Split `packages/core` out of `apps/web/src/server` (the folder boundary already makes this a move, not a rewrite) |
| Android app | Expo app in `apps/mobile`, generated client from `/api/v1` OpenAPI |
