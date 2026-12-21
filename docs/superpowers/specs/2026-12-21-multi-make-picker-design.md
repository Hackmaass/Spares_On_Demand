# Multi-make bike picker and category-first home (short design)

Approved by the owner on 2026-12-21.

## Intent
Riders of any make should be able to start from a part type, then narrow by bike. More makes arrive as their catalogues are uploaded, so the structure must exist before the data does.

## Goals
- Bike choice becomes Make → Model → Variant (→ Paint where the book lists one), everywhere the picker appears.
- Add 11 makes with no models yet: Kawasaki, Bajaj, Triumph, Jawa, Yezdi, Husqvarna, KTM, Honda, Suzuki, Harley-Davidson, Yamaha. Royal Enfield owns every bike held today.
- Home leads with the categories grid. The bike picker becomes a compact "Find parts for your bike" bar under it. "Our bikes" tiles are grouped by make.
- Category page gets a Make → Model → Variant filter above the list. Default is "All bikes"; starts from the saved bike when there is one.
- Mobile first (360 px): native selects, touch targets ≥ 48 px, no horizontal scroll, filter usable one-handed.

## Non-goals / anti-goals
- No models, parts or fitment for the new makes. A make without a catalogue never reaches a part page or a fitment answer.
- No change to `src/server/fitment`. The filter reuses the saved-bike and `?all=1` logic.
- No animation. No new service, library or table.
- The About page photo gate (`ABOUT_READY`) stays as is; it is not made public by this change.

## Constraints
- Spelling: "Java" becomes **Jawa** and "Harley Davidson" becomes Harley-Davidson (the actual brands). Owner can revert.
- "Royal Enfield" appears only as plain text naming the make (CLAUDE.md rule 8).
- The saved-bike cookie stays `configId[.paintId]`, so existing garages keep working.
- Strings via `lib/strings.ts`. Visual choices follow `DESIGN.md`; UI goes through `/impeccable`.
- Scope change from "Royal Enfield-only": record as `docs/decisions/011-multi-make.md`, update `CLAUDE.md`, `PRODUCT.md` and the affected `docs/dev/*`.

## Approaches
1. **A `make` field on each bike in `server/bike/registry.ts`, plus a `MAKES` list that can hold makes with no bikes (chosen).** Smallest change; keeps the one-registry rule ("add a bike only with its imported book").
2. A makes table in the database. Rejected: the registry is code, not data, and a table would need a migration and a seed for no gain.
3. Derive the make from the model name. Rejected: fragile, and cannot represent a make with no models.

## Design
- `registry.ts`: `MAKES = [{ id, name }]` (Royal Enfield first). `Config` gains `makeId`. Existing `bike/uce/retired` helpers set `royal-enfield`. `MAKES` is exported with a `models` list per make (empty for the 11).
- `bike/index.ts`: `pickerMakes()` returns makes → models → variants → paints as plain data. Empty makes carry `soon: true`.
- `features/bike/picker.tsx`: gains a Make select first. A make with no models shows "Catalogue coming soon" and no further selects; submit stays inert.
- Home (`app/page.tsx`): categories grid first, compact picker bar, "Our bikes" grouped by make.
- Category page: filter bar reusing the picker data. Choosing a bike sets the saved bike (existing `saveBike` action) and the list narrows; "All bikes" uses the existing no-bike path.
- Footer bike list groups by make.
- Tests: Vitest for `pickerMakes` (every config has a make, empty makes marked, no model is orphaned) and the registry; Playwright path for Make → Model → Variant on a 360 px viewport.

## Left to the builder
Exact markup and spacing (via `/impeccable`), the copy for "coming soon", whether the category filter is inline or a sheet on mobile (sheet if it takes more than one screen of height at 360 px).
