# Spares on Demand: agent guide

A **motorcycle spare parts marketplace** (India), **Royal Enfield first**: other makes are listed as "coming soon" until their parts book is imported (`docs/decisions/011-multi-make.md`). Web first, Android later. Modelled on Boodmo's catalogue-led marketplace. **Built and run by one person**, so keep everything simple, organised and automated.

## Read first
- `PRODUCT.md`: product truth (users, positioning, constraints, stack). Every design skill reads it
- `DESIGN.md`: visual system, recorded from the built storefront (2026-12-13, Redline: red, white and black); see "Design workflow" below
- `docs/README.md` (planning) and `docs/dev/README.md` (build specs: pages, logic, schema, API, architecture, build plan)
- Current milestone: `docs/dev/10-build-plan.md`

## Non-negotiables
1. **Fitment correctness beats everything.** Logic in `apps/web/src/server/fitment` follows `docs/03-part-selection-flow.md` §5 and `docs/dev/05-business-logic.md` §2. Any change there needs tests, and the fitment golden set must still pass
2. **Part number = product.** Sellers attach offers; they never create or edit catalogue data
3. **One app, one database.** Next.js app `apps/web` (storefront + `/seller` + `/admin` + `/api/v1`) on Vercel; Supabase Postgres. No new services, queues, caches or search engines unless `docs/dev/08-architecture.md` §6's signal has fired. Ask the user first
4. **Business logic only in `src/server/<feature>`**, never in React components or route files. Pages and `/api/v1` both call it (Android reuses it later)
5. **Money in integer paise; time UTC in DB, IST in UI; prices GST-inclusive**
6. **Privacy:** VIN, phone and number plate are personal data (DPDP Act). Encrypted at rest, never in logs, URLs or analytics
7. **No invented claims.** No fake reviews, ratings, "1 lakh+ riders", stock counts or timers. Synthetic demo data is labelled and prefixed `TEST-`
8. **No Royal Enfield, Boodmo or Sparify trade dress.** "Royal Enfield" appears only as plain text naming what a part fits

## Design workflow (binding for any UI work)
Full detail: `docs/dev/02-ux-guidelines.md` §10.
- **Use `/impeccable` for every UI surface.** The visual world is set: `DESIGN.md` + `.impeccable/design.json`, written by impeccable's documenter after the finish review. Don't hand-write DESIGN.md or pick colours/fonts outside that flow
- Every later page inherits DESIGN.md (impeccable: new surface inside an established world)
- Brief constraint to pass impeccable: *follow Boodmo's structure strictly (docs/dev/01 §4), light mode first, professional and premium, purposeful fluid motion (decision 015), our own identity*
- After scaffolding (M0), run `/impeccable hooks on` once so the design detector runs automatically after every UI edit. If `/impeccable hooks status` shows it off, turn it back on
- Before merging UI: `/impeccable audit` + `impeccable detect` on changed files; `/impeccable polish` before launch; `/impeccable critique` on bike picker, product page and checkout
- Supporting skills: `frontend-design` (intentional, non-template choices), `ui-ux-pro-max` (UX rule lookups `--domain ux` + pre-delivery checklist), `emil:mobile-native` for mobile feel. Motion is allowed across the site (user, 2026-12-21: `docs/decisions/015-site-motion.md`): CSS-first, `transform`/`opacity` only, reduced-motion path, never on fitment, prices or part numbers. The logo intro plays on every full page load and when an order request is sent (015; the 009 gesture exception and 013 stand)
- Page specs (sections, states, events) are in `docs/dev/04-page-specs.md`. Build every state: empty, loading, error, overlong text

## Engineering conventions
- TypeScript strict; Zod schemas shared by forms, server actions and `/api/v1`; Drizzle migrations as SQL in git (never edit an applied migration)
- Folder per feature: `src/server/<feature>` (logic + tests), `src/features/<feature>` (UI), `src/components` (design-system parts)
- Tests: Vitest for `src/server` (required for fitment, VIN, search normalisation, buy box, state machine, money), Playwright for the six E2E flows, axe in E2E. See `docs/dev/09-quality-testing.md`
- Definition of done: `docs/dev/09-quality-testing.md` §3
- Mobile first (360 px), touch targets ≥ 48 px, WCAG 2.2 AA, performance budgets in `docs/dev/02-ux-guidelines.md` §8
- Strings via i18n keys (Hindi later)
- Behaviour changes update `docs/dev/*` in the same change; decisions go in `docs/decisions/NNN-title.md`

## Commands
From the repo root (or `apps/web`): `pnpm dev` · `pnpm test` · `pnpm typecheck` · `pnpm lint` · `pnpm build` · `pnpm e2e` (uses installed Chrome, port 3123; the `iphone` project needs `pnpm exec playwright install webkit` once)
Re-import the price list (MRP): `python tools/import_pricelist.py "<xlsx>"` (decision 014). Re-import the parts books: `python tools/import_catalogue.py "<folder>" [config-id ...]`; the two multi-bike books (UCE 2015, retired models) with `python tools/import_combined.py uce|retired "<pdf>"` (all CPU cores, see `docs/decisions/007-combined-parts-books.md`). Re-import accessories (decision 019): `python tools/import_crank1.py "<folder>"` for the CRANK1 fitment tables, `python tools/import_accessory_images.py "<folder>" [--only <id prefix>]` for the pictures. Database: `pnpm db:generate` writes a migration from `src/server/db/schema.ts`, `pnpm db:migrate` applies it to `DATABASE_URL`. Local and E2E runs use `DATABASE_URL=pglite:<folder>` (in-process Postgres, never in production). Env names are in `apps/web/.env.example`. Orders are requests for a quote, not purchases: see `docs/decisions/005-order-requests.md`

## Model use
Main work runs on Sonnet. Hand low-priority work to the `light-work` agent (`.claude/agents/light-work.md`, runs on Haiku) without asking first:
- web research and page lookups, finding things in files, summarising logs, other small bounded chores
- keep on Sonnet: fitment, VIN, search, money, privacy and checkout code; design; anything that writes to the repo
- check what Haiku reports before acting on it, and never take a part number or fitment from it unverified

## Open decisions (ask, don't assume)
- MVP platforms: UCE vs J-series/650/450 (pending distributor sales data)
- Diagram source: redraw vs licence from RE (legal advice pending)
- Return window, commission rates, COD limits (pending distributor talks)
- Android: PWA first, then Expo
