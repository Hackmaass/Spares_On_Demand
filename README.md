# Spares on Demand

A Royal Enfield spare parts marketplace. This first build covers the Continental GT 650 BSVI; prices, sellers and checkout are demo data. See [docs/decisions/001](docs/decisions/001-gt650-demo-slice.md).

```bash
pnpm -C apps/web install
pnpm dev          # http://localhost:3000
```

Parts drawings are not in the repo. To see them locally, run the importer once against the parts book:
`python tools/import_catalogue.py "<parts book.pdf>"`.

Planning docs: [docs/README.md](docs/README.md). Build specs: [docs/dev/README.md](docs/dev/README.md).
