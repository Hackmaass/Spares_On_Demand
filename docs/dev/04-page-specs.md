# 04 — Page specs

Each page lists: **Job** (what the visitor gets done) · **Sections** (top to bottom, mobile order) · **Data** (API, see [07](07-api.md)) · **States** · **Logic** · **Events** (analytics, see [09 §4](09-quality-testing.md)).
UX rules and components: [02](02-ux-guidelines.md). Business rules: [05](05-business-logic.md).
**Layout order is set by [01 §4](01-reference-teardown.md)** (Boodmo parity, 2026-12-09). The lists below say what each page must eventually hold; where their order or controls differ, 01 §4 wins.
Before building any page: run the design workflow in [02 §10](02-ux-guidelines.md#10-design-workflow-how-the-look-gets-made-binding-for-build-sessions).

---

## 0. Boot and loading screens (every page)
The logo assembles itself ([013](../decisions/013-boot-animation.md)). **Boot screen:** black, about 2.4 s, on every full page load (opening the site, a reload; not when moving between pages inside the site; decision [015](../decisions/015-site-motion.md)); tap, any key or "Skip intro" ends it; none with reduced motion; a `sod_boot` cookie suppresses it (tests only). **Sending screen:** while "Send order request" is being submitted on checkout, the logo assembles full-screen with "Opening WhatsApp…" until the browser leaves for WhatsApp (gone on form errors; ends itself after 6 s). **Loading mark** (decision [017](../decisions/017-fluid-navigation.md)): between pages the current page stays, with a red line at the top; after 0.7 s the mark alone, in brand colours, assembles over it (in the first two seconds after a full load, only the line: decision [018](../decisions/018-performance.md)). States: finished by CSS alone with scripts off; at 320 px and in landscape it fits the screen.

## 1. Home
**Job:** start a search or identify the bike in under 10 seconds.
**Sections**
1. **Red hero** (swept lower edge): headline plus the **Select your bike** card at the very top: Make → Model → Variant → Tank paint → *Search parts* (opens the bike page). Search sits in the header above. With a bike saved the card shows that bike instead of the form: its name, *Shop parts*, *Parts drawings* and *Change bike* (opens the bike sheet) (decision [016](../decisions/016-ui-polish.md)). Owner's call 2026-12-21: the bike choice stays in the hero, not lower on the page
2. Search by category: icon tiles, *View all*, directly under the hero. Performance accessories closes the grid as one full-width tile with real product pictures (everywhere the tiles show)
2a. With a saved bike that has a service basket (today the 650 twins): *Service parts for your bike*, four part cards with fitment chips. No "popular" claim: there is no sales data
3. Shop by bike: one heading per make that has bikes, one tile per model with its variant count; then one line naming the makes still coming soon
4. How the shop works: three true statements, in a black band with a slanted top edge
5. Later, when real data exists: popular parts, open-order strip
**Data:** `GET /home` (models, categories, kits, popular), `GET /me/garage`
**States:** no bike / bike active / returning user with an open order (show the order strip at the top)
**Events:** `search_submitted`, `bike_picker_opened`, `home_tile_clicked`

## 2. Search results
**Job:** from a query to the right part.
**Sections:** query + active-bike chip ("Showing parts that fit Classic 350 · change") → filter chips row (Origin, Category, Brand, Price, In stock, Fits only ✓ default on with a bike) → result count + sort (Relevance, Price ↑↓, Fastest delivery) → part cards grid (2 columns mobile, 4–5 desktop) → pagination (infinite scroll + "Load more" button for accessibility, URL page param)
**Logic**
- Part-number-shaped query with exactly one hit → redirect to the product page (keep `?q=` for back)
- Superseded number → product page of the current revision with a banner "575139/D is replaced by 575139/F"
- With a bike: default filter "Fits my bike"; a toggle shows all with fitment chips
- Without a bike: no fit chip on each card; one line above the list ("Select your bike to check if this fits", opens the bike sheet) says it once. A card's Add to cart is the red primary button; *View part* (when fit is wrong or unconfirmed) is the quiet one
- Zero results: *Ask us on WhatsApp* with the query filled in, then the category tiles (built). Later: did-you-mean, synonym suggestion, category guess, and log the query to `/admin/search`
**Data:** `GET /search?q&bike&filters&sort&page`
**Events:** `search_results_viewed {q, count, zero}`, `search_result_clicked {rank}`

## 3. Bikes index, model hub, year landing
**Job:** find "my bike" by browsing (also the SEO entry).
- `/bikes`: platforms as sections, model tiles with year range
- `/bikes/[model]`: hero photo, year chips, "Is yours UCE or J-series?" helper where it applies (photo comparison), popular parts and kits for the model, "Add to garage"
- `/bikes/[model]/[year]`: runs the variant questions ([05 §1](05-business-logic.md)) → `/bike/[configId]`
**Events:** `bike_selected {method:'browse'}`

## 4. Bike page (`/bike/[configId]`)
**Job:** everything for this exact bike: Boodmo's vehicle page plus RE depth.
**Sections**
1. Title "Classic 350 (J-series) · 2021–2024 · Dual ABS · Alloy", photo, **spec sheet** (platform, engine cc, emission, fuel system, ABS, wheels, start, production years), "Save to My Garage" / "This is my bike ✓"
2. Colour picker (swatches), optional, explained: "Only needed for tank and body panels"
3. **Service kit** card: odometer input → due items
4. Entry points: **Categories** (tree, filtered) · **Diagrams** ("View in diagram") · **Search within this bike**
5. Popular parts for this config
**Data:** `GET /configs/:id`, `GET /configs/:id/categories`, `GET /configs/:id/popular`
**Events:** `bike_page_viewed`, `garage_saved`

## 5. Category listing (`/c/[category]` and `/c/[category]/[configId]`)
**Job:** browse a category for a bike. Same layout as search results, with a breadcrumb `Classic 350 › Brakes › Brake pads`, the subcategory chips row, and a short SEO intro (collapsed on mobile).
**Logic:** without a bike in the URL or garage, show all parts with "Fits N bikes" chips and a sticky "Add your bike to filter" bar.
**Performance accessories (2026-12-24, decisions 012 and 019):** `/c/performance-accessories` is not a parts list. It shows third-party products for every make from `server/accessories`. States, all in the address (`?make=&model=&type=&page=`, a plain GET form that works without scripts):
- *Nothing chosen:* the finder (make, model, type) and ten product-type tiles with a picture and count
- *A bike:* its products grouped by type, first 8 of each and *See all*; each card names the matching bike and position ("Front, 2 sets")
- *A type:* its products, 48 a page
- *Nothing found:* says so, with a tip and *Ask us on WhatsApp*

Card: picture on a fixed 4:3 panel (cut-out, catalogue photo, or a faint greyscale logo when there is none), brand, name, part number, bikes, *Ask for price*. No prices and no fitment chip: the intro says the bikes are the catalogue's. Lists filtered by make or model are not indexed.

**Accessory page (`/accessories/[id]`):** picture (with a note when a range shares one), brand, name, part number with *Copy*, finishes, key points, *Ask for price* (bottom bar on phones), About this product, Specifications, Bikes it is listed for (by make, collapsed when there are several), More for the same bikes. `Product` structured data without an offer.

**Search:** `/search` also matches accessories (`server/accessories/search.ts`): an accessory's own part number finds it; otherwise words the product doesn't answer must all name one bike it is listed for ("duke 390 clutch cover"). Rider words like silencer map to the catalogue's. They appear under the parts in a "Performance accessories" section (first 24, then a link to the category), and a link under the title jumps to it; with no parts match, the accessories are the whole result.
**Bike bar (2026-12-21, decision 011):** with a saved bike the page opens with "Parts for <bike>", a *Change* button (opens the bike sheet; choosing a bike there keeps the shopper on the category) and an *All bikes* / *Fits my bike only* link (`?all=1`). That bar is the page's only filter: category pages have no filter panel or Filters bar (search keeps both).
**Grouped (2026-12-17, see decision 008):** a category opens as a list of *places on the bike* (the drawing section names, A to Z, with part counts); one place opens that group's parts (`?g=`), a category with a single place on this bike opens it straight away, A to Z, fasteners last. Search stays one ranked list. List rows are compact: name, masked number, fit chip, one outlined action. Add appears only when the fit is certain (FITS); with no bike or a doubtful fit the row says View part, and one bar asks for the bike.

## 6. Product (part) page (`/parts/[partSlug]`) ★
**Job:** be sure it fits, then buy it from the best seller.
**Price (2026-12-21, decision 014):** where the distributor's price list has this exact part number and the names agree, the buy box shows the MRP (`₹490`, "MRP. Incl. of all taxes") with the note "Prices may vary", and the mobile bar shows it too. Any other part shows "No price yet". List rows, cards and cart lines show the same MRP. Nothing else about price (no seller, delivery, saving) shows. Every price carries "Prices may vary" under it; a part without one shows *Price on WhatsApp* on lists and in the cart, and *Ask price on WhatsApp* here (decision [017](../decisions/017-fluid-navigation.md)).
**Sections (mobile order)**
1. Breadcrumb (category path)
2. **Fitment banner** for the active bike (Fits / Doesn't fit + "See parts that fit" / Check + inline answer chips / no bike + "Add your bike")
3. Gallery (swipe, zoom, alt text), origin badge
4. Title (rider name + catalogue name), brand, **part number** (full, copy button), **"See all parts in <section>"** (opens the viewer with this part selected; the saved bike's book when it lists the part, else the first that does), revision note ("Replaces 575139/D, /E")
5. **Buy box:** price, MRP, % off, "Incl. of all taxes", stock, **dispatch + delivery date for the pincode**, seller name, Add to cart (primary) + Buy now, quantity, EMI line when applicable
6. Pincode field (inline, remembered)
7. **"You'll also need"** (from the same diagram figure / kit BOM: gaskets, washers, clips) with checkboxes → "Add all"
8. **Alternatives:** Genuine ↔ OEM-supplier ↔ Aftermarket for the same role, each with a fitment chip
9. **Where it sits:** diagram thumbnail with the hotspot → "View in diagram"
10. **Specifications** (dimensions, thread, material)
11. **Compatibility table:** platform → model → years → variant, with "Your bike ✓" highlighted; "Choose" per row sets the bike
12. **All sellers' offers** table (when > 1 seller)
13. Reviews (phase 2), Q&A (phase 2)
14. Trust row: return policy, GST invoice, genuine-proof note for "Genuine RE"
**Sticky bottom bar (mobile):** price, fit chip and Add to cart; the offer card keeps quantity and Buy now. With Check or Doesn't fit, the bar shows only *Check before adding*, which leads to the sentence to tick.
**Desktop:** two columns: part, fit, drawing on the left; the buying box on the right, sticky, in the first screen. **Phone:** the same order in one column. There is no picture box until real photos exist; the drawing in "Where it sits" is the picture and opens the viewer. No separate specification card: it only repeated the title.
**Uncertain or wrong fit:** when the state is Check or Doesn't fit, the buyer must tick a sentence ("I have checked this is the version on my bike" / "I am buying this for a different bike") before Add to cart or Buy now works. Listings and drawing rows never add such a part directly; they open this page.
**Logic:** fitment computed server-side per request (bike from cookie/garage) and **not cached across users**. Out of stock everywhere → "Notify me" + alternatives up top. Superseded part page → banner + redirect option to the current revision.
**Data:** `GET /parts/:slug?bike=`, `GET /parts/:id/offers?pincode=`, `GET /parts/:id/related`
**Events:** `part_viewed {fitment_state}`, `fitment_check_answered`, `add_to_cart {source:'pdp'}`, `alternative_clicked`

## 7. Diagram groups and viewer
**Job:** find a part by where it sits, without knowing its name.
- `/bike/[configId]/diagrams`: groups (Engine, Frame & body, Electricals, Brakes & wheels, Transmission, Fuel & exhaust) → figure thumbnails with titles. Groups start folded with a section count; the bike page's category tile opens its group (`?c=`) and the filter box opens the groups it matches. In the viewer, row Add buttons are outlined; the red Add is the phone bar for the chosen part
- **Viewer:** desktop = diagram left, table right. The drawing is always shown whole (no scrolling inside it); tap it to open it **full screen** (decision 009): pinch, double-tap, drag with momentum, flick sideways for the next drawing, flick down or Esc or Back to close; every number is a ring you can hit. Under it a **bottom sheet with three heights** (the chosen part and its one red Add / half the list / the whole list); choosing from the list centres that number and drops the sheet. Zoom buttons stay for people who cannot pinch
- Table columns: No. · Part (name + part no.) · Qty · Fitment · Price · Add
- Tap hotspot ↔ highlight row (two-way); `?h=` in the URL; arrow keys move between hotspots
- Mouse over a row or hotspot previews the pair without changing the selection or the URL; nothing sticks on touch
- A row whose part is in the cart shows "N in cart" (all sellers added up), linking to the cart; Add stays available. The phone buy bar shows it too
- Rows without a part (not serviced separately) are shown greyed: "Sold only as part of #3"
- Figures and rows that don't apply to this config are hidden; rows conditional on an unanswered attribute show "Check"
- "Add selected" for several rows at once
**Data:** `GET /configs/:id/figures`, `GET /figures/:id?bike=`
**Events:** `diagram_opened`, `hotspot_clicked`, `add_to_cart {source:'diagram'}`

## 8. Service kit and kits

**Built:** on phones the *Add N items* button stays in a bar at the bottom of the screen (decision 016).
**Job:** one click for everything a service needs.
- Input: odometer (km) or the service number from the RE schedule
- Output: lines by role (oil + qty, oil filter, air filter, plug, drain washer, chain lube…), each resolved to the best part for this config, with Genuine/Aftermarket toggles per line, checkboxes, total, "Add N items to cart"
- "What's in an RE service" explainer (collapsible)
- `/kits/[slug]`: fixed bundles (chain sprocket kit, clutch kit) with fitment per bike
**Data:** `GET /configs/:id/service-kit?km=`, `GET /kits/:slug?bike=`
**Events:** `service_kit_viewed`, `kit_added {lines, value}`

## 9. My Garage and add-bike flow
**Shop without a bike (2026-12-17):** the bike sheet and My Garage offer "Shop without a bike", remembered in the same cookie as `none`. The site stops asking for a bike (header says "Any bike"), lists show every bike's parts, and list rows may Add straight away; the part page still says whether it fits a bike you choose. A buyer who wants a fit check picks a bike at any time.
**Job:** save my bikes once; the whole site adapts.
- Garage: bike cards (photo, nickname, config summary, odometer, "Active" toggle, service due) + "Add a bike"
- **Add-bike flow** (sheet on mobile, modal on desktop), three tabs:
  1. **Chassis no. (VIN)**: 17-character field with live format check (`ME3…`), "Where do I find it?" (RC photo + frame photo). Result: decoded config + confidence; if partial → the remaining questions
  2. **Number plate** (phase 2): plate field → consent checkbox → lookup → confirm "Is this your bike?"
  3. **Pick it**: model tiles → year → questions
- Ends on a **confirmation moment**: bike photo + summary + "Set as my bike". This is one of the designed "satisfying" moments
- Works without login (garage in a cookie/localStorage); merges into the account on login
**Events:** `bike_added {method, confidence}`, `vin_decode_failed`

## 10. Cart
**Job:** check everything fits and is affordable, then go.
**Sections:** lines grouped **by seller** (separate shipments) → each line: image, name, part no., **fitment line note for the active bike**, qty stepper, price, remove/save for later → "You'll also need" suggestions → price summary (items, delivery per seller group, discount, total, "You save ₹X") → Checkout button (sticky on mobile)
**Empty cart:** says so, one *Find a part* action, then the category tiles, so the page is never a dead end.
**Logic:** re-validates price, stock and fitment on open and before checkout; changes are shown as line messages ("Price changed from ₹420 to ₹450"). Lines marked ❌ or ⚠ get a warning, not a block.
**Events:** `cart_viewed`, `cart_line_changed`, `checkout_started`

## 11. Checkout and success
**Job:** pay with as few taps as possible.
One page, three collapsible steps; on mobile only one step is open at a time:
1. **Login** (OTP via phone) if not logged in. Guest checkout with phone OTP counts as a login
2. **Address:** saved addresses or a new one (pincode first → auto-fill city/state; name, phone, house/street, landmark); GSTIN optional for business invoices
3. **Delivery:** per seller group, ETA and fee
4. **Payment** (Razorpay): UPI (intent/QR) first, cards, netbanking, EMI (above threshold), **COD / partial COD** per [05 §5](05-business-logic.md)
- Order summary sticky (desktop right column / mobile collapsible top)
- "Place order" → in-flight state → success page: order number, per-shipment ETA, "Track on WhatsApp" opt-in, "Add another bike part" CTA. Second designed "satisfying" moment
**Errors:** payment failed → stay on the page, order kept as `payment_pending`, retry options; never create a duplicate order (idempotency key)
**Events:** `checkout_step_completed {step}`, `payment_initiated {method}`, `order_placed`, `payment_failed`

## 12. Login and account
- `/login`: phone → OTP (6 digits, auto-read on Android via WebOTP), resend in 30 s, no passwords
- Account home: orders strip, garage, addresses, wishlist (phase 2), notification preferences (WhatsApp/SMS/email), privacy (download/delete my data, as the DPDP Act requires), logout

## 13. Orders, tracking, returns
- Order list: status chips; order detail: shipments (one per seller) with a tracking timeline, invoice download (GST), "Need help?"
- `/track`: order no. + phone OTP, no account needed
- **Return/replace:** pick lines → reason (**Didn't fit** / Damaged / Wrong item sent / Changed mind) → for "Didn't fit": confirm the bike it was fitted to + optional photo → pickup slot → refund method (original / store credit). Shows the policy window and the status timeline
**Events:** `return_requested {reason}`

## 14. Seller profile (phase 2)
Name, city, ratings, dispatch performance, genuine-proof badge, return policy.

## 15. Help, policies, articles (Read mode)
- Help centre with search; key articles: *Find your chassis number*, *UCE vs J-series: which do I have?*, *Genuine vs aftermarket*, *Returns*, *COD*
- Policies: returns, shipping, privacy (DPDP), terms, genuine-parts policy, seller policy
- **Terms (2026-12-25):** `/policies/terms`, text in `src/lib/terms.ts`, indexed and in the sitemap. Main points, numbered clauses with a contents list (folded on phones, beside the text on laptops), business details. It also holds the shipping and returns rules until those get pages of their own. Owner's rules and what is still missing: [decision 020](../decisions/020-terms-and-conditions.md)
- **Privacy (2026-12-25):** `/policies/privacy`, text in `src/lib/privacy.ts`, same layout as the terms (`src/components/legal-page.tsx`), indexed and in the sitemap. It states which cookies and outside services the site uses, so change it together with them: [decision 021](../decisions/021-privacy-policy.md)

## 15b. About us (`/about`)

**Job:** let a rider who has never met the shop see that it is real, then hand them back to the catalogue. Persuade mode inside the Redline world; no animation, no carousel.
**Sections:** red hero (headline, the shop's own lead line, "Find parts for your bike" opens the bike sheet, "Call the shop", the shop-front photo) · photo mosaic (one large, two small, one wide) · how an order works (three steps, same truths as the home page) · black "Talk to us" band (call, WhatsApp, email; socials are in the footer).
**Facts rule:** only what the shop has said itself (Facebook bio, phone, email). No follower counts, review counts, founding year or address until the owner supplies them; add them here and as `LocalBusiness` JSON-LD then.
**Photos:** slots are in `src/server/about`; a slot without a file shows a placeholder. The page is linked from the footer, in the sitemap and indexed (owner's call, 2026-12-21), with a "Photo coming soon" tile on each empty slot; the shot list for the owner shows only outside production. Blur number plates and faces first.
**States:** placeholder (no file) · photo · overlong contact text wraps.

## 16. "Sell with us" landing
For distributors: what we do (demand, catalogue matching, no listing work), commission summary, requirements (GST, RE distributor proof), "Apply" form → admin onboarding queue.

---

## 17. Seller portal pages (dense Operate)
- **Dashboard:** today's orders to accept or ship, SLA timers, low stock, payout summary
- **Offers:** table (part no., name, matched part, price, MRP, stock, dispatch days, status), inline edit, filters (unmatched, out of stock); **CSV upload** → match report: exact matches, matched via supersession, unmatched (with suggestions), price-sanity warnings (price > MRP, > 3× median)
- **Orders:** accept (or reject with a reason, which hurts the rating) → mark packed → generate label (Shiprocket) → handover; bulk actions
- **Returns:** inspect → accept/reject with photo evidence
- **Payouts:** settlement cycles, line-level commission, TCS/TDS, downloadable statements
- **Profile:** GSTIN, PAN, bank (verified via penny drop by the payment provider), pickup addresses, documents (RE distributor proof)

## 18. Admin pages (dense Operate, keyboard-first)
- **Vehicle tree editor:** tree on the left, form on the right; config attributes as fixed enums; colour list with swatches; "configs that would merge or split" warnings
- **Part editor:** base no. + revision, role, origin, brand, specs (key/value with units), images, supersession chain editor (with the `backward_compatible` flag), cross-refs
- **Fitment grid:** rows = configs, columns = parts (or the reverse); bulk tick; every change becomes a **pending row** until a second person approves (two-person rule); source required on each change
- **Diagram editor:** upload image → click to drop numbered hotspots → each hotspot links to a figure item (part, qty, note) → set config applicability/conditions → preview as a customer would see it
- **VIN patterns:** table + unknown-VIN queue (VINs users entered that we couldn't decode, with the bike they picked manually → one-click "create pattern")
- **Search tools:** synonyms editor, zero-result queries (sorted by count), pinned results
- **Returns triage:** "didn't fit" returns list → open the fitment row → mark the row wrong / customer error / seller sent the wrong item
- **Orders / sellers / content / users:** standard CRUD and state actions with an audit log
