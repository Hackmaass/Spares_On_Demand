# Multi-make picker and category-first home: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bike choice becomes Make → Model → Variant with 11 empty makes added, the home page leads with categories, and a category page gets a bike filter bar.

**Architecture:** `Config` gains `makeId`; a `MAKES` list (which may hold makes with no bikes) lives in `server/bike/registry.ts`. `pickerMakes()` feeds the existing `BikePicker`, which gains a Make select. The picker already lives in one site-wide sheet (`#bike-sheet` in `app/layout.tsx`), so the home page and category filter just open that sheet. No new service, table or dependency.

**Tech Stack:** Next.js (app router), TypeScript strict, Vitest (`src/server`), Playwright (`apps/web/tests`, mobile project exists via `isMobile`), Tailwind classes already in use.

**Spec:** `docs/superpowers/specs/2026-12-21-multi-make-picker-design.md`

## Global Constraints
- Mobile first at 360 px: native `<select>`s, touch targets ≥ 48 px (`min-h-12`), no horizontal scroll, no animation.
- Strings only via `apps/web/src/lib/strings.ts`.
- Make names: Royal Enfield, Kawasaki, Bajaj, Triumph, Jawa, Yezdi, Husqvarna, KTM, Honda, Suzuki, Harley-Davidson, Yamaha (in this order; ids kebab-case, e.g. `harley-davidson`).
- "Royal Enfield" appears only as plain text naming the make.
- `src/server/fitment` is not touched. Saved-bike cookie format `configId[.paintId]` is unchanged.
- Logic in `src/server/<feature>`, not in components. All UI work follows `DESIGN.md`; finish with `/impeccable audit` and `impeccable detect` on changed files.
- Commits carry no Claude co-author line (owner's standing rule).

## Review Focus
- A make with no models selected, then Search parts: nothing is saved and no error page (Task 2 test).
- Changing Make after choosing model/variant/paint clears the three below it (Task 2 test).
- `next` redirect target `//evil.com`, `/c/../admin`, `https://x` must be rejected (Task 3 test).
- A cookie saved before this change (`continental-gt-650-bs6.ventura-blue`) still describes the same bike (Task 1 test).
- "Harley-Davidson" and a long variant label at 360 px do not overflow horizontally (Task 5 test).

---

### Task 1: Makes in the registry and `pickerMakes`

**Files:**
- Modify: `apps/web/src/server/bike/registry.ts`, `apps/web/src/server/bike/index.ts`
- Test: `apps/web/src/server/bike/bike.test.ts`

**Interfaces:**
- Produces: `MAKES: { id: string; name: string }[]`; `Config.makeId: string`; `makeOf(c: Config): { id; name }`; `pickerMakes(): PickerMake[]` where `PickerMake = { id: string; name: string; soon: boolean; models: PickerModel[] }` and `PickerModel` keeps its current shape (`{ id, name, variants: { id, name, paints }[] }`). `MODELS`, `CONFIGS`, `configById`, `bikeLabel` keep their signatures. `pickerModels` is removed.

- [ ] **Step 1: Failing tests** in `bike.test.ts` (replace the `pickerModels` import and last test):
```ts
it("offers every book in the picker exactly once, under Royal Enfield", () => {
  const ids = pickerMakes().flatMap((m) => m.models.flatMap((md) => md.variants.map((v) => v.id)));
  expect(ids.sort()).toEqual(CONFIGS.map((c) => c.id).sort());
  expect(CONFIGS.every((c) => c.makeId === "royal-enfield")).toBe(true);
});
it("lists the 12 makes in order and marks the ones without a book as soon", () => {
  const makes = pickerMakes();
  expect(makes.map((m) => m.name)).toEqual(["Royal Enfield", "Kawasaki", "Bajaj", "Triumph", "Jawa", "Yezdi", "Husqvarna", "KTM", "Honda", "Suzuki", "Harley-Davidson", "Yamaha"]);
  expect(makes.filter((m) => m.soon).map((m) => m.id)).toEqual(makes.slice(1).map((m) => m.id));
  expect(makes[0].soon).toBe(false);
});
it("keeps an old cookie describing the same bike", () => {
  expect(describeBike(parseSavedBike("continental-gt-650-bs6.ventura-blue"))?.label).toBe("Continental GT 650 · BS6");
});
```
- [ ] **Step 2:** `pnpm --filter web test -- bike` (or `pnpm test` from root). Expected: FAIL, `pickerMakes` not defined.
- [ ] **Step 3: Implement.** `registry.ts`: add `makeId` to `Config`; the `bike()` helper sets `makeId: "royal-enfield"` (`uce`/`retired` inherit via spread); export `MAKES` with the 12 entries above; export `makeOf = (c: Config) => MAKES.find((m) => m.id === c.makeId)!`. `index.ts`: `pickerMakes()` maps `MAKES` to `{ id, name, soon: models.length === 0, models }` where models come from `MODELS` filtered by `configs[0].makeId` and mapped exactly as `pickerModels` did; delete `pickerModels`. Update the one remaining runtime caller list in Task 2.
- [ ] **Step 4:** run the same tests. Expected: PASS.
- [ ] **Step 5:** `git add apps/web/src/server/bike && git commit -m "Add makes to the bike registry and pickerMakes"`

### Task 2: Make select in the picker, with the "coming soon" state

**Files:**
- Modify: `apps/web/src/features/bike/picker.tsx`, `apps/web/src/lib/strings.ts` (`picker` block), `apps/web/src/app/layout.tsx`, `apps/web/src/app/garage/page.tsx` (swap `pickerModels()` for `pickerMakes()` and the prop `models` for `makes`)
- Test: `apps/web/tests/shop.spec.ts`

**Interfaces:**
- Consumes: `pickerMakes`, `PickerMake` (Task 1).
- Produces: `BikePicker({ makes: PickerMake[]; idPrefix: string; initial?: { configId; colourId? } })`. New strings: `picker.make: "Make"`, `picker.chooseMake: "Choose make"`, `picker.soon: "Catalogue coming soon"`, `picker.soonNote: (make: string) => \`We don't list ${make} parts yet. Check back soon.\``.

- [ ] **Step 1: Failing E2E** (new test in `shop.spec.ts`, runs on desktop and mobile projects): open `/`, click the bike bar (added in Task 4; until then open via the header button named "Check compatibility" or "Select bike"), in `#bike-sheet`: `getByLabel("Make")` has option "Royal Enfield" and "Kawasaki"; select Kawasaki → text "Catalogue coming soon" visible, `getByLabel("Model")` not visible, `getByRole("button", { name: "Search parts" })` is disabled; select Royal Enfield, Continental GT 650, then switch Make to Kawasaki and back to Royal Enfield → Model shows "Choose model" (cleared).
- [ ] **Step 2:** `pnpm e2e -g "make"`. Expected: FAIL, no "Make" label.
- [ ] **Step 3: Implement.** In `picker.tsx` add `makeId` state (initial from the `initial.configId` owner make); Make select first (`id={prefix}-make`, label "Make", `required`, same `.field` class, no `name`). Changing make resets model, config and paint. If the chosen make has `soon`, render a note (`<p className="card p-3 text-sm">`) instead of Model/Variant/Paint and set the submit button `disabled`; otherwise unchanged (Model disabled until a make is chosen). Order the options as given by `pickerMakes()`; mark soon makes with ` (coming soon)` suffix text only if it fits one line at 360 px, otherwise leave the label plain.
- [ ] **Step 4:** run the E2E again. Expected: PASS. Also `pnpm typecheck`.
- [ ] **Step 5:** commit "Make select in the bike picker".

### Task 3: Stay on the category page after choosing a bike

**Files:**
- Create: `apps/web/src/server/bike/next.ts` (re-exported from `index.ts`)
- Modify: `apps/web/src/app/actions.ts` (`saveBike`), `apps/web/src/features/bike/picker.tsx`
- Test: `apps/web/src/server/bike/next.test.ts`

**Interfaces:**
- Produces: `safeNext(raw: unknown): string | null` returns the path only when it matches `/^\/c\/[a-z0-9-]+$/` and the id is a real category (`categoryById`), else `null`. `saveBike` reads form field `next`; when `go` is not `"bike"` and `safeNext(next)` is set, it `redirect`s there. The picker adds `<input type="hidden" name="next" value={pathname}>` using `usePathname()` and sets `go` to `"bike"` only when the path is not a category page.

- [ ] **Step 1: Failing test**:
```ts
it("accepts only real category paths", () => {
  expect(safeNext("/c/engine")).toBe("/c/engine");
  for (const bad of ["//evil.com", "/c/../admin", "https://x.com/c/engine", "/c/not-a-category", "/c/engine?x=1", "", undefined, 3]) expect(safeNext(bad)).toBeNull();
});
```
- [ ] **Step 2:** run `pnpm test -- next`. Expected: FAIL (module missing).
- [ ] **Step 3:** implement as specified; wire `saveBike` and picker. Behaviour: on `/c/<id>` the sheet saves the bike and the category list re-renders for that bike; everywhere else it still opens the bike page.
- [ ] **Step 4:** tests pass; E2E: on `/c/engine` choose Royal Enfield → Continental GT 650 → BS6 → Search parts, URL stays `/c/engine`, heading contains "Continental GT 650".
- [ ] **Step 5:** commit "Keep the shopper on the category page after choosing a bike".

### Task 4: Home is category-first, category page gets a bike bar

**Files:**
- Modify: `apps/web/src/app/page.tsx`, `apps/web/src/components/listing.tsx`, `apps/web/src/lib/strings.ts` (`homePage`, `list`)
- Test: `apps/web/tests/shop.spec.ts`

**Interfaces:**
- Consumes: `MAKES`, `MODELS`, `makeOf` (Task 1); the site-wide `#bike-sheet`.
- New strings: `homePage.findBike: "Find parts for your bike"`, `homePage.findBikeNote: "Pick make, model and variant. We check every part against your bike."`, `list.bikeBar: (label: string) => \`Parts for ${label}\``, `list.allBikesShort: "All bikes"`, `list.change: "Change"`.

- [ ] **Step 1: Failing/updated E2E.** Rewrite the two existing tests that assume an inline picker on home: "pick a bike…" (line 39) now clicks the home button "Find parts for your bike", then fills Make/Model/Tank paint inside `#bike-sheet`; "the main action of each phone screen…" (line 169) asserts the first category link on `/` is `toBeInViewport({ ratio: 1 })` at the mobile size. Add: with a saved bike, `/c/engine` shows the text "Parts for Continental GT 650 · BS6" with a "Change" button and an "All bikes" link to `?all=1`; with no bike the existing "Select bike" card still shows.
- [ ] **Step 2:** run, expect FAIL.
- [ ] **Step 3: Implement.** `page.tsx`: hero keeps the `h1` and body line only (no `BikePicker`, no `hero-card`); directly under it the categories grid (the existing section, moved up, "View all" link kept); then a full-width card button `popoverTarget="bike-sheet"` titled `findBike` with `findBikeNote`, min-height 48 px; the saved-bike service section stays below it; "Shop by bike" becomes one `<h3>` per make that has bikes, tiles as today, and a single quiet line naming the makes without a catalogue ("Coming soon: Kawasaki, Bajaj, …", built from `MAKES` with no models). `listing.tsx`: when `categoryId` is set and `bike` is set, render above the list a bar like the existing no-bike card: bike label, a `btn btn-quiet` "Change" (`popoverTarget="bike-sheet"`), and an "All bikes" link (`href({ all: "1" })`, `min-h-12`). Do not change `Listing` behaviour on search or garage.
- [ ] **Step 4:** run Playwright (`pnpm e2e`); expect PASS including the existing `sound()` axe checks.
- [ ] **Step 5:** commit "Category-first home and a bike bar on category pages".

### Task 5: Docs and mobile verification

**Files:**
- Create: `docs/decisions/011-multi-make.md`
- Modify: `CLAUDE.md` (first paragraph and "Open decisions"), `PRODUCT.md`, `docs/README.md`, and the `docs/dev/*` pages that describe the picker or home (`grep -ril "model.*variant" docs/dev`)
- Test: `apps/web/tests/shop.spec.ts`

- [ ] **Step 1: Failing mobile test:** at the mobile project size, for `/`, `/c/engine` and the open bike sheet with "Harley-Davidson" selected, assert `document.documentElement.scrollWidth <= window.innerWidth`, and every `button`, `select` and `a` inside `#bike-sheet` has height ≥ 48 px.
- [ ] **Step 2:** run; fix any overflow or short target it exposes in the Task 2/4 markup.
- [ ] **Step 3: Docs.** `011-multi-make.md`: the decision (makes added, new makes empty until a catalogue is imported, "Java" spelled Jawa, why the registry rather than a table, what was left out: footer stays a plain model list while only one make has bikes). Update the "Royal Enfield-only" wording in `CLAUDE.md`, `PRODUCT.md` and `docs/README.md`; add the "add a make's first bike" step to the registry comment ("Add a bike only together with its imported book").
- [ ] **Step 4: Gate.** `pnpm typecheck && pnpm lint && pnpm test && pnpm e2e`, then `/impeccable audit` and `impeccable detect` on the changed UI files, `/impeccable critique` on the bike picker. Expected: all green; fix findings.
- [ ] **Step 5:** commit "Document the multi-make change".
