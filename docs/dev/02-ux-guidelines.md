# 02 — UX guidelines and design workflow

These are the **UX rules** for every surface. They are durable product decisions.
**Direction (user, 2026-12-09):** light mode, professional and premium, Boodmo's layout ([01 §4](01-reference-teardown.md)), purposeful motion since 2026-12-21 ([015](../decisions/015-site-motion.md)). The tokens are recorded in `DESIGN.md` from the built result. See §10.

## 1. Experience goals

1. **"Does it fit my bike?" is answered before price.** The fitment state is the loudest thing on a part view
2. **Boodmo's layout and steps** (see [01 §4](01-reference-teardown.md)): same places, same names (My Garage, Compatibility, Offers from N sellers)
3. **Calm, confident, quick.** Fewer badges and pop-ups than Boodmo or Sparify; every element earns its place
4. **One thumb, slow network.** Mid-range Android on 4G is the main device
5. **No decoration that is not information.** Motion only where it explains something ([015](../decisions/015-site-motion.md)); no themed art or celebration effects; feedback is text and state, with motion that supports it

## 2. Surface modes (impeccable vocabulary)

| Surface | Mode | Means |
|---|---|---|
| Home, bike landing pages | **Operate** | Select a bike or search at once, as on Boodmo |
| Search, listing, product, garage, diagram viewer, cart, checkout, account | **Operate** | Scanability, consistency, known patterns, brand shows in precise details |
| Help, policies, articles, how-to-find-your-VIN | **Read** | Comprehension first |
| Seller portal, admin/catalogue tool | **Operate** (dense) | Tables, keyboard, bulk actions |

## 3. Global layout

### Header (all customer pages)
- **Mobile:** menu button · logo · search icon (inner pages) · cart. Home and search pages show the full search row. The logo is the wordmark alone below 380px; from 380px the red bike mark joins it
- **Desktop:** menu button · logo (bike mark plus wordmark) · search (wide, centred) · cart
- **Your bike strip:** at every width a black line under the white header always shows the saved bike with *Change*, or "Select bike". Same component on phone and desktop. From 1024 px the same strip also links Categories, Parts drawings, Service kit (if the bike has one) and My Garage (decision 016)
- **Saved bike** opens the picker sheet (Make → Model → Variant → Tank paint). It changes every result, so it is always visible
- **Menu** is a drawer: Home, Categories, Parts drawings, Service kit, My Garage, Cart, About us
- Demo or policy bar: one line, true statements only

### No bottom tab bar
Boodmo's mobile web has none. The bottom of the screen belongs to the one action of the page: Add to cart, Checkout, or Sort \| Filters.

### Footer

Link groups fold on phones and are open, in two columns, from 768 px (decision 016).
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
| **Bike picker** | Chained selects: Make → Model → Variant → Tank paint (optional). Starts on the saved bike's make, else Royal Enfield. A make with no catalogue shows "Catalogue coming soon" and no Search button. *Number plate* · *VIN* later |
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
- Budgets on a mid-range Android, 4G: **LCP < 2.5 s, INP < 200 ms, CLS < 0.1**, JS per route ≤ 170 KB gzip. Last measured 2026-12-22: [018](../decisions/018-performance.md)
- Fonts are cut to what the site uses. A new weight, width or character outside the ranges in `tools/subset_font.py` needs that script run again
- Images: AVIF/WebP, responsive `srcset`, lazy below the fold, fixed aspect ratios

## 9. Motion
Decision [015](../decisions/015-site-motion.md) (user, 2026-12-21). Sheets, the drawer, the lightbox and toasts slide and fade (enter 200-350 ms, exit faster); buttons and cards give press and hover feedback; accordions open smoothly; the cart count nudges when something is added. `transform`, `opacity` and colour only, the `--ease-out` curve, no bounce. Never on fitment chips, prices or part numbers; no scroll-reveal. Reduced motion removes movement and keeps opacity and colour. The logo intro ([013](../decisions/013-boot-animation.md)) plays on every full page load and as the sending screen when an order request is sent.

## Touch behaviour (2026-12-10)
- Every tap shows an instant pressed state; hover styles apply to mouse only
- An open sheet or menu holds the page still behind it; a phone held sideways gets a header that scrolls away
- Test on a real phone with `pnpm dev` and the computer's Wi-Fi address

## 10. Design workflow: how the look gets made (binding for build sessions)

1. `PRODUCT.md` (done) holds product truth for every design skill
2. **First UI build session:** run `/impeccable` on the **home page** (Persuade) or the **product page** (Operate) as a new surface. With no visual authority yet, impeccable runs its **new-world flow**: a structured choice with the user (decision page), a locked direction contract in a surface brief, a build, a finish review, then the **documenter writes `DESIGN.md` + `.impeccable/design.json` from the built result**
3. Constraint to give impeccable: *Boodmo's structure strictly ([01 §4](01-reference-teardown.md)), light, premium, no animation; own identity, not Boodmo's navy/blue, Sparify's orange or RE's trade dress*
4. Every later surface **inherits** DESIGN.md (impeccable "create a whole surface inside an established world")
5. Before shipping any surface: `/impeccable audit` (a11y/perf/responsive) and `/impeccable polish`; `/impeccable critique` for key flows (bike picker, product page, checkout)
6. Supporting skills: `frontend-design` (intentional, non-template choices), `ui-ux-pro-max` (UX rule checks: `python scripts/search.py "<concern>" --domain ux`, and its pre-delivery checklist), `emil:mobile-native` for mobile feel
7. Android (later): impeccable with platform `android`, built on the same DESIGN.md tokens
