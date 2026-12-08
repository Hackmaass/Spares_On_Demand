# 09 — Quality, testing, analytics

For one person, tests are what let you change things without fear. Test the logic that costs money when it's wrong; don't chase coverage numbers.

## 1. What gets tested

| Layer | Tool | Must cover |
|---|---|---|
| Domain logic (`src/server`) | **Vitest** | Fitment engine (every branch + property test), VIN decode (check digit, wildcards, unknown), part-no normalisation, next-question choice, buy box, landed price, COD eligibility, order state machine (all legal and illegal transitions), settlement math, refund math |
| DB queries | Vitest + local Postgres (Supabase CLI) | Fitment batch query incl. supersession, search ranking on a fixed fixture set |
| API | Vitest calling route handlers | Auth, idempotency on `POST /orders`, webhook signature rejection, seller isolation (seller A can't read seller B's orders) |
| E2E | **Playwright** (mobile Chrome viewport + desktop) | 1. pick bike → search → product → add → checkout (Razorpay test mode) → success. 2. VIN add-bike. 3. Diagram → add row. 4. Return "didn't fit". 5. Seller: CSV upload → accept → label. 6. Admin: fitment edit → second user approves |
| Visual / design | `/impeccable audit` + `impeccable detect` on changed UI | Before merging any UI change ([02 §10](02-ux-guidelines.md)) |
| Accessibility | `@axe-core/playwright` in the E2E runs | Zero serious/critical violations |
| Performance | Lighthouse CI on home, search, product, checkout (mobile profile) | LCP < 2.5 s, CLS < 0.1, INP < 200 ms, JS budget ([02 §8](02-ux-guidelines.md)) |

**Fitment golden set:** a CSV of (bike, part, expected state) pairs checked by a mechanic. It grows with every "didn't fit" review. CI fails if any pair changes. This is the Phase 0 exit test from [../05](../05-marketplace-mvp-roadmap.md) turned into a permanent guard.

## 2. CI (GitHub Actions)
On every PR: typecheck → lint → unit/integration → build → E2E against the Vercel preview → Lighthouse CI → axe. Merging to `main` deploys to production; DB migrations run as a separate manual workflow (button press) so a deploy never changes the schema by surprise.

**Migration rule (expand → migrate → contract):** a migration only *adds* (tables, nullable columns, indexes) and is run **before** merging the code that needs it, so old and new code both work against it. Removing or renaming something is a later, separate migration, run after no deployed code uses the old shape.

## 3. Definition of done (any feature)
- [ ] Logic in `src/server`, with tests for its branches
- [ ] UI follows DESIGN.md; impeccable audit clean (or findings noted and agreed)
- [ ] Empty, loading, error and overlong-content states built
- [ ] Mobile (360 px) and desktop checked
- [ ] Keyboard path works; axe clean
- [ ] Analytics events from [04](04-page-specs.md) fire with the right properties
- [ ] No PII in logs, URLs or analytics
- [ ] Docs updated if behaviour changed (`docs/dev/*`)

## 4. Analytics (PostHog)
- Event names `object_action` in snake_case, as listed per page in [04](04-page-specs.md)
- Common properties: `bike_state` (none / candidates / resolved), `platform`, `fitment_state`, `device`
- **Funnels to watch weekly:** home → bike added; search → product → cart → order; product with FITS vs CHECK → add-to-cart rate
- **Key metrics:** conversion, wrong-part return rate (target < 2%), zero-result search rate, % sessions with an identified bike, seller accept SLA %, payment success rate by method
- Session replay with all inputs masked; no VIN, phone or plate in event properties

## 5. Error monitoring
Sentry with alerts to your phone for: new error types, payment webhook failures, job failure rate > 5%, cron missed.
