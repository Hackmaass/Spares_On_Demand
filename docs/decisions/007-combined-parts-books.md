# 007: Combined parts books (UCE 2015 and retired models)

Date: 2026-12-17. Status: imported and tested; not yet published (owner reviews first).

## Decision
Two Royal Enfield books list several bikes in one table. They are imported by `tools/import_combined.py` into the same one-JSON-per-bike shape as the single-bike books, so the app needs no new code path (a new entry in `bike/registry.ts` and `catalog/books.ts` per bike).

| Book | How it marks fitment | Bikes (config ids) |
|---|---|---|
| UCE Models Parts Catalogue, July 2015 | One part number per bike column | `bullet-350-uce-ks`, `bullet-350-uce-es`, `electra-350-uce-es`, `classic-350-uce`, `classic-500-efi-uce` |
| Retired Models Parts Catalogue, Dec 2025 | A bullet (small image) under each model a part fits, plus New and Old part numbers | `bullet-350-std`, `deluxe-dlx`, `machismo-mac`, `campus-cam`, `electra-4s-ks/es`, `electra-5s-ks/es`, `bullet-500`, `lightning-500`, `lightning-535`, `lightning-535-es`, `machismo-a350`, `machismo-a500`, `thunderbird-ks/es` |

## How it reads, and why
- **A bike is a model column.** The retired book's CI and LB headings are engine families; every model code sits under exactly one, so they do not need to be part of the bike.
- **Bullets are read by position.** Each bullet's centre is matched to the model column it sits in, using the template's column edges. The importer checks them against every page's detected grid and stops on a mismatch. It never counts bullets.
- **Row splitting.** A ruled row can hold several parts; a part is a printed line with a part number, quantity or bullet, and other text goes to the nearest part.
- **Keys.** The key cell is merged over a block of rows with its label in the middle. Keys are matched to parts by splitting the table's parts into one contiguous block per label, with blocks only starting where the table rules a new key cell. Where two key cells are read as one (p96, p380 of the retired book) it falls back to position alone and says so. Keys only link a part to its drawing number: they never affect fitment.
- **Old numbers.** The retired book's Old column becomes a `supersededBy` note from the old number to the new one, so searching or visiting an old number lands on the current part. A row with only an old number is not imported.
- **Withdrawn numbers.** The UCE book prints withdrawn numbers light grey. They are left out (455 of them), never imported as orderable.
- **Not imported:** dealer special tools (08-10 and following), indexes, the service-bulletin checklist, kit picture pages whose parts are already in the numbered sections.
- **Shared drawings.** Each book's drawings are rendered once into `private/diagrams/uce-2015/` and `private/diagrams/retired-2025/`; `Config.drawings` names the folder, and the drawing route's allow-list still comes from the bike's own book. A bike's drawing only keeps tap points for parts that bike has.
- **Part-number spelling.** Where the same part is printed two ways across books, the existing spelling wins (`590288/a` becomes `590288/A`, UCE `140542` becomes `140542/-`), because the app tests that one part is one product. `50023/C` (retired book, p90) is printed that way, kept as printed.

## Checks
Golden set rows for both books, read off rendered pages, including bikes a part must not fit. Two parts (`502042/A`, `500214F` on the Thunderbird KS) return `CHECK`: the book's bullet names the KS but the row's own text names a narrower variant, which is the fitment engine behaving as designed.

## Open
- **Duplicate-looking bikes.** The UCE book's Classic 350 and Classic 500 EFI sit beside the existing `classic-350-bs3` and `classic-500-bs3`. They are separate variants labelled "UCE", with their own part numbers. Owner to decide whether to keep both.
- **Memory.** Every book is read into memory at start-up (the shortcut in `catalog/books.ts`). It is now about 22 MB of JSON. Move to the database (docs/dev/06) when it becomes a cold-start problem.
- **Derived claims.** No model years or specs are shown: the retired book's start and end years are not imported.
