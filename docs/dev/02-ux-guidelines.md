# 02 — UX guidelines and design workflow

These are the **UX rules** for every surface. They are durable product decisions.
The **visual world** (palette, type, tokens, motion grammar) is deliberately **not** decided here: it is created with the user on the first real screen through `/impeccable` and recorded in `DESIGN.md` from the built result. See §10.

## 1. Experience goals

1. **"Does it fit my bike?" is answered before price.** The fitment state is the loudest thing on a part view
2. **Familiar to Boodmo users** (see [01 §3](01-reference-teardown.md)): same places, same names (My Garage, Origin, Compatibility, Sellers)
3. **Calm, confident, quick.** Fewer badges and pop-ups than Boodmo or Sparify; every element earns its place
4. **One thumb, slow network.** Mid-range Android on 4G is the main device
5. **Satisfying moments where they matter:** identifying the bike, the "Fits ✓" confirmation, adding a kit to the cart, order placed. Small, quick, meaningful motion there; quiet everywhere else

## 2. Surface modes (impeccable vocabulary)

| Surface | Mode | Means |
|---|---|---|
| Home, bike landing pages, campaign pages | **Persuade** | Bold identity, clear single action (search / add your bike) |
| Search, listing, product, garage, diagram viewer, cart, checkout, account | **Operate** | Scanability, consistency, known patterns, brand shows in precise details |
| Help, policies, articles, how-to-find-your-VIN | **Read** | Comprehension first |
| Seller portal, admin/catalogue tool | **Operate** (dense) | Tables, keyboard, bulk actions |

## 3. Global layout

### Header (all customer pages)
- **Mobile:** row 1 = logo · bike chip · cart. Row 2 = search (sticky on scroll). Hamburger for categories / account / help
- **Desktop:** logo · *Shop by bike* · search (wide, centred) · bike chip · account · cart
- **Bike chip** = active garage bike ("Classic 350 · 2023 · Dual ABS ▾"). Tap → switch bike / add bike / "No bike (show all)". With no bike: "＋ Add your bike". It's always visible, because it changes every result on the site
- Announcement bar: one line, real policies only (free delivery threshold, returns, COD)

### Mobile bottom nav (≤ 5 items)
`Home · Categories · Garage · Orders · Account`. Cart stays in the header (Boodmo habit). The bottom nav hides on checkout.

### Footer
Policies, help, contact, sitemap links by model ("Classic 350 parts", "Interceptor 650 parts"). This is an SEO surface.

### Floating help
A WhatsApp/help button, bottom right, above the bottom nav. Hidden on checkout payment steps.

## 4. The fitment language (the core component set)

One visual vocabulary, used everywhere a part appears (card, product page, cart line, diagram row, search suggestion):

| State | Label | Meaning | Action |
|---|---|---|---|
| **Fits** | "Fits your Classic 350" | Every candidate config fits | — |
| **Doesn't fit** | "Doesn't fit your Classic 350" | No candidate fits | "See parts that fit →" (role fallback) |
| **Check** | "Fits if: dual-channel ABS" | Candidates disagree | Inline answer chips ("Single" / "Dual"). One tap settles it and updates the garage bike |
| **No bike** | "Fits 6 bikes" | No active bike | "Add your bike to check" |

Rules:
- Colour **plus** icon **plus** words; never colour alone (WCAG)
- The "Check" question is answered **in place**, never in a modal; the answer saves to the garage
- The same component in four sizes: chip (card), row badge (tables), banner (product page), line note (cart)

## 5. Core components

| Component | Notes |
|---|---|
| **Search box** | Autocomplete as you type (debounced ~150 ms), grouped: *Part numbers* · *Parts for your bike* · *Categories* · *Bikes*. Recognises part-number shape (`575139/F`, `RAN00033B`) and jumps straight to the product. Voice input (Web Speech API) where supported. Rotating example placeholder (static under reduced-motion) |
| **Bike picker** | Photo tiles grouped by platform → year chips → only the needed variant questions, each with a photo of what to look at. Progress shown as removable chips ("Classic 350 ✕ · 2023 ✕"). Alternative tabs: *Number plate* · *VIN* |
| **Part card** | Image (1:1, reserved space), origin badge, name, fitment chip, price + MRP + % off, dispatch promise, masked part no. Whole card tappable; "Add" button separate, ≥ 48 px |
| **Offer row** | Seller, rating (when real), dispatch, price, Add. The best offer is the default; "N more sellers" expands |
| **Diagram viewer** | Zoomable SVG/raster with hotspot numbers; tap hotspot ↔ highlight table row (both directions); rows show fitment + price + Add; pinch-zoom and pan on mobile; keyboard: arrows move between hotspots |
| **Kit / bundle** | List of lines with checkboxes (all on by default), each line with its own fitment + price, a total, "Add N items". Unticking updates the total live |
| **Quantity stepper** | − / value / +, min 1, max = stock; pre-filled from the diagram Qty |
| **Pincode check** | Inline field, remembered; shows "Delivery by Thu, 12 Dec" per offer |
| **Price** | `₹1,234` (Indian grouping, `Intl.NumberFormat('en-IN')`), MRP struck, "% off" only when MRP is real; "Incl. of all taxes" |
| **Empty states** | Always say what happened + one next action. "No parts found for 'tanki' on your Hunter 350. Try 'fuel tank' or browse Fuel & Air" |
| **Toasts** | Add-to-cart confirmation with "View cart"; 4 s; announced via `aria-live` |

## 6. Interaction and feedback rules

- **Optimistic add-to-cart**: the cart count updates immediately, and is rolled back with a message if the server rejects it
- Every action responds within 100 ms (pressed state); anything > 400 ms shows progress
- Skeletons only where the layout is known (cards, tables); keep reserved space (CLS < 0.1)
- URLs reflect state: filters, sort, active diagram figure and selected hotspot are in the URL, so they are shareable and the back button works
- Never lose input: forms keep values after errors; checkout keeps state across reloads
- Submit buttons stay enabled; disable only while in flight, with an idempotency key (orders, payments)
- Errors sit next to the field, in plain words, saying how to fix it

## 7. Copy and language

- Plain English at about Class 8 reading level; Indian English conventions ("pincode", "RC", "chassis number")
- Say "chassis number (VIN)" the first time, then "chassis no."
- Use part names riders use, with the catalogue name second: "Clutch plate (friction plate)"
- Search synonym list (Hinglish + common misspellings) is maintained in admin (see [05 §3](05-business-logic.md))
- Never: "Oops!", jokes in error states, fake urgency
- All strings go through i18n keys from day one (Hindi later)

## 8. Accessibility and performance floor

- WCAG 2.2 AA: contrast 4.5:1 text / 3:1 UI, visible focus, full keyboard path, labelled icon buttons, alt text on part images ("Oil filter 575139/F, top view")
- Touch targets ≥ 48 × 48 px with 8 px gaps (workshop hands)
- `prefers-reduced-motion` respected everywhere
- Budgets on a mid-range Android, 4G: **LCP < 2.5 s, INP < 200 ms, CLS < 0.1**, JS per route ≤ 170 KB gzip
- Images: AVIF/WebP, responsive `srcset`, lazy below the fold, fixed aspect ratios

## 9. Motion principles (the grammar itself is chosen in the impeccable world step)

- Motion explains change: bike identified (chip lands in the header), item added (count bumps), fitment resolved (state cross-fades)
- Enter 150–250 ms, exit faster; no motion on scroll-heavy listing pages beyond the essentials
- Use the `emil` skills (`animate`, `choreograph`, `mobile-native`) when building motion

## 10. Design workflow: how the look gets made (binding for build sessions)

1. `PRODUCT.md` (done) holds product truth for every design skill
2. **First UI build session:** run `/impeccable` on the **home page** (Persuade) or the **product page** (Operate) as a new surface. With no visual authority yet, impeccable runs its **new-world flow**: a structured choice with the user (decision page), a locked direction contract in a surface brief, a build, a finish review, then the **documenter writes `DESIGN.md` + `.impeccable/design.json` from the built result**
3. Constraint to give impeccable at that step: *familiar to Boodmo users in structure (§3, [01 §3](01-reference-teardown.md)); own identity, not Boodmo's navy/blue, Sparify's orange or RE's trade dress*
4. Every later surface **inherits** DESIGN.md (impeccable "create a whole surface inside an established world")
5. Before shipping any surface: `/impeccable audit` (a11y/perf/responsive) and `/impeccable polish`; `/impeccable critique` for key flows (bike picker, product page, checkout)
6. Supporting skills: `frontend-design` (intentional, non-template choices), `ui-ux-pro-max` (UX rule checks: `python scripts/search.py "<concern>" --domain ux`, and its pre-delivery checklist), `emil:*` for motion and mobile feel
7. Android (later): impeccable with platform `android`, built on the same DESIGN.md tokens
