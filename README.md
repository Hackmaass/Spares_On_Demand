# Spares on Demand

A Royal Enfield spare parts marketplace. This demo covers 12 bikes from their parts catalogues; prices, sellers and checkout are demo data. See [docs/decisions/002](docs/decisions/002-multi-bike-boodmo-layout.md).

```bash
pnpm -C apps/web install
pnpm dev          # http://localhost:3000
```

Parts drawings are in `apps/web/private/diagrams/` ([decision 003](docs/decisions/003-publish-drawings.md)). To rebuild them and the catalogue from the parts books (about 20 minutes, needs `pymupdf`):
`python tools/import_catalogue.py "<folder>"`.

**Deploy (Vercel):** import this repo and set **Root Directory** to `apps/web`.

Planning docs: [docs/README.md](docs/README.md). Build specs: [docs/dev/README.md](docs/dev/README.md).
