# Spares on Demand

A Royal Enfield spare parts marketplace. This demo covers 12 bikes from their parts catalogues; prices, sellers and checkout are demo data. See [docs/decisions/002](docs/decisions/002-multi-bike-boodmo-layout.md).

```bash
pnpm -C apps/web install
pnpm dev          # http://localhost:3000
```

Parts drawings are not in the repo. To see them locally, run the importer once against the folder of parts books (about 20 minutes, needs `pymupdf`):
`python tools/import_catalogue.py "<folder>"`.

Planning docs: [docs/README.md](docs/README.md). Build specs: [docs/dev/README.md](docs/dev/README.md).
