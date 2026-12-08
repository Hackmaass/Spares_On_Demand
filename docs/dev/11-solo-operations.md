# 11 — Running it alone

Goal: the business runs itself day to day. You handle exceptions, catalogue quality and sellers. Everything else is automated or self-service.

## 1. What runs without you

| Area | Automation |
|---|---|
| Deploys | Merge to `main` → Vercel deploys; one-click rollback |
| Payments | Webhooks + 15-min reconciliation; refunds via API |
| Seller SLA | Reminders at 18 h, auto-cancel + refund at 24 h |
| Shipping | Labels, pickups and tracking via Shiprocket; status from webhooks |
| Customer updates | WhatsApp/SMS on every order state change |
| Search & SEO | Nightly reindex + sitemaps |
| Settlements | Nightly calculation; you approve the payout batch weekly (one click) |
| Dependencies | Renovate PRs, auto-merged for patch versions when CI is green |
| Backups | Supabase daily backups + nightly `pg_dump` to a separate bucket (PITR add-on once volume justifies ~$100/month) |
| Alerts | Sentry → phone: payment webhook failures, job failures, new errors, cron missed |

## 2. Your routine

**Daily (≈20 min)**
- Admin dashboard: orders stuck in a state > SLA, failed payments, open returns
- **"Didn't fit" returns → fitment review** (this is the quality loop that matters most)
- WhatsApp support inbox

**Weekly (≈1–2 h)**
- Approve the seller payout batch
- Zero-result searches → add synonyms or missing parts
- Unknown-VIN queue → create patterns
- PostHog funnels + key metrics ([09 §4](09-quality-testing.md))
- Merge Renovate PRs that need a look

**Monthly**
- Backup restore drill (restore to a scratch project, run smoke tests)
- Review commission and settlement statements against Razorpay
- Rotate any expiring keys; check WhatsApp template status

## 3. Runbooks (one page each, kept in `docs/runbooks/` when built)
- Payment captured but order not placed → run reconcile for the order id
- Courier stuck (no scan > 48 h) → Shiprocket escalation → inform customer
- Seller unresponsive → pause seller (offers hidden instantly) → reassign or refund
- Bad fitment source discovered → bulk-revoke rows by `source_ref` → reindex → notify affected open orders
- Site down → Vercel status / rollback → Supabase status → Sentry
- Data request (DPDP) → admin user page → export / delete

## 4. Keep it organised
- One repo, one app, one database. Resist adding services ([08 §6](08-architecture.md#6-scaling-path-only-when-the-signal-appears) lists when to add them)
- Every feature in its own folder (`src/server/<feature>`, `src/features/<feature>`)
- Decisions recorded as short notes in `docs/decisions/NNN-title.md` (what, why, date)
- Docs change in the same PR as the behaviour
- Use Claude Code with this repo's `CLAUDE.md`; it loads the design and engineering rules every session
