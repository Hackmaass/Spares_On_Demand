# Performance accessories: Implementation Plan

> For agentic workers: use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** A Performance accessories category listing the five catalogues' Royal Enfield and universal products by brand, with a WhatsApp "Ask for price" link.
**Architecture:** typed data in `src/server/accessories` (+ Vitest); one new entry in `CATEGORIES` (the icon map is typed on it, so an icon is forced); the category route renders `AccessoryList` instead of `Listing` for that id.
**Tech Stack:** Next.js, TypeScript, Vitest, Playwright (phone 360 px + desktop).
**Spec:** `docs/superpowers/specs/2026-12-21-performance-accessories-design.md`

## Global Constraints
No prices/MRP, no brand images, no fitment claim of our own; strings in `lib/strings.ts`; 48 px targets; no animation; fitment code untouched; commits have no Claude co-author line.

## Review Focus
- No `₹`, `MRP`, `INR` or price digits anywhere in accessory text (Task 1 test).
- A product whose fits the catalogue does not state shows the "ask us" line, never an empty fits list (Task 2 E2E).
- The price link encodes names with `&`, quotes and `/` safely (Task 1 test).
- `/categories` and the sitemap include the new category; home grid stays free of horizontal overflow at 360 px (Task 2 E2E).

### Task 1: Data and price link
**Files:** create `apps/web/src/server/accessories/index.ts`, `accessories.test.ts`.
**Produces:** `BRANDS`, `ACCESSORIES: Accessory[]` (`{ id; brandId; name; kind?; finishes?: string[]; fits: string[]; details?: string }`), `ACCESSORY_CATEGORY = "performance-accessories"`, `priceRequestUrl(shopNumber: string, a: Accessory): string` (`https://wa.me/<digits>?text=<encoded>`).
- [ ] Failing tests: ids unique and every `brandId` exists; 50 products (Pro-Spec 6, Mototredz 7, Red Rooster 20, RLZ 16, Powertronic 1); no text matches `/₹|MRP|INR|\bRs\b/i`; Powertronic fits has the 26 Royal Enfield rows; Atlas fits is exactly `["Classic 650"]`; `priceRequestUrl("919999900000", {name:"Heat Shield (LH & RH)"...})` contains `wa.me/919999900000?text=` and `%26` and no raw `&` after `text=`.
- [ ] Run, see FAIL; implement; run, PASS; commit.

### Task 2: Category, icon, page
**Files:** modify `server/catalog/categories.ts` (add `{ id: "performance-accessories", name: "Performance accessories" }`), `components/icons.tsx` (gauge glyph), `app/c/[category]/page.tsx`, `app/categories/page.tsx` (count = `ACCESSORIES.length`), `lib/strings.ts`; create `features/accessories/accessory-list.tsx`; test `tests/shop.spec.ts`.
- [ ] Failing E2E (phone + desktop): home grid has a "Performance accessories" link; `/c/performance-accessories` shows brand headings for the five brands, a card "Atlas" with "Classic 650", a card with no stated fits shows "doesn't say which bikes", every "Ask for price" link is `wa.me` with `text=` and is >= 48 px tall, no `₹`/MRP text, axe clean, no horizontal overflow; `/categories` lists the category.
- [ ] Implement page (brand `<h2>`, cards, `<details>` for lists over 6), icon, strings. Run, PASS.
- [ ] Commit.

### Task 3: Docs and gate
**Files:** `docs/decisions/012-performance-accessories.md` (scope ruling, left-out list, spelling corrections, no prices/photos, what the owner must confirm), `docs/dev/04-page-specs.md` (category page note).
- [ ] `pnpm typecheck && pnpm lint && pnpm test && pnpm e2e` all pass; commit.
