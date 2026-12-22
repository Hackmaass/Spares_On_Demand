# 01 — Reference UI teardown: Boodmo + Sparify

Researched 2026-12-07/08 in a browser. Functional teardown of Boodmo: [../01-boodmo-teardown.md](../01-boodmo-teardown.md). This doc covers **UI patterns** and what our users will expect.

> Note: the user's "sparify.com" is a parked domain for sale. The actual shop is **sparify.co**, an Indian Shopify store for motorcycle parts and accessories with a large Royal Enfield section.

## 1. Boodmo: what the eye sees

| Area | Pattern | Keep? |
|---|---|---|
| Header | Logo left, search in the centre (on inner pages), Sign in, cart with count, hamburger | ✅ Layout. Users expect search in the header on every page |
| Home hero | Large light-blue field, **one big search box** with rotating placeholder examples (`"Maruti Alto Oil Filter"`) + **voice-search mic** + search button. Under it: **"ADD CAR TO MY GARAGE"** | ✅ Search-first hero + "Add bike to My Garage". Voice search is a good fit for riders who don't know spellings |
| Vehicle picker | Number plate box ("IND ____") **or** 4 chained dropdowns | ✅ Chained dropdowns: **Make → Model → Variant → Tank paint** (paint only where the book names paints). Number plate later (needs a lookup provider) |
| Offers carousel | Brand promo banners ("Free delivery 7–13 Dec") | ⚠️ Later. Needs real offers; no fake promos |
| Category grid | Icon tiles: Maintenance, Filters, Lighting… "Load more" | ✅ |
| Product card | Image, OEM badge, name, price + struck MRP + % off, brand, **masked part no. `165...070`**, dispatch time, fulfilment badge | ✅ Adds a **fitment chip** for the active bike |
| Product page | Gallery left; right: brand, title, badges (**Fulfilled by**, **Free delivery**, **"boodmo's Choice"**), seller + rating, **price big**, MRP, "incl. taxes", stock count, price-history link, **Check Compatibility** button, part no. / origin / class grid, links (OEM catalogue, compatibility, replacements from ₹X). **Add to cart + Buy now** under the gallery. **Pincode** "Deliver to" | ✅ Nearly all. Our version leads with the **fitment banner** |
| Pincode modal | Pops up on the first product view: "Share your pincode to see offers with the fastest delivery" | ⚠️ Ask inline, not as a blocking modal |
| Lower product page | Aftermarket/OEM replacements tabs, specs table, **compatibility table** ("Choose" per row), **all sellers' offers** table | ✅ |
| Floating "Support" tab | Red vertical tab on the right edge | ✅ As a WhatsApp/help button |
| Content | Troubleshooting articles at the bottom of home | ✅ Phase 2 (SEO) |
| Look | Deep navy + bright light blue, white cards, plain sans. Clean, a bit dated, dense, utilitarian | Familiar **structure**, not copied **look** (see §4) |

## 2. Sparify.co: what it adds

| Area | Pattern | Keep? |
|---|---|---|
| Announcement bar | Rotating: "1 lakh+ riders trust us", "7-day easy return & exchange", "**Partial COD above ₹4,000, pay just 5% now**", Instagram follow | ✅ Bar for *real* policies only (returns, COD). ❌ No made-up trust numbers |
| Header | Logo, search with **typing-animation placeholder**, account, cart; mega menu: **Shop By Bike** (RE models listed), Shop By Spares, Shop By Accessories, **Wholesale Price**, Track Order, FAQ, Blog, Wishlist, Return & Replacement, Brand Directory | ✅ "Shop by bike" mega menu, Track order in the header. "Wholesale" = our workshop accounts (phase 2) |
| Collection page | Filters: **Select your bike**, availability, price, category; sort; 367 products; badges "Bestsellers", "Premium"; star rating on cards; "Choose options" vs "Add to cart" | ✅ Bike filter at the top, ratings when real |
| Product page | Title, ⭐ 4.8 (25 reviews), price, **"Ships in 24 hours"**, **"Confirmed fitment ✓ Interceptor 650 ✓ Continental GT 650"**, **bundle variants** ("BMC air filter" / "+ NGK iridium plugs"), qty stepper, Add to cart / Buy it now, **EMI / no-cost EMI** line, "Exchange in 7 days: how it works", **check estimated delivery**, coupon, **Frequently bought together**, reviews with **customer photos and videos**, embedded video popup, **WhatsApp chat** button, Rewards widget | ✅ Fitment checklist (ours is per *config*, not just per model), bundles → our kits, FBT → "you'll also need", photo reviews, EMI line, delivery check, WhatsApp |
| Retention | Rewards, refer-and-earn, affiliate program, returning-customer coupon | Phase 2+ |
| Look | Orange logo, white, black pill buttons, dense Shopify theme, lots of badges and pop-ups | ❌ Too noisy. Learn from the content, not the chrome |

**Sparify's weakness, which is our opening:** fitment is **model-name level only** ("Interceptor 650"). There's no year, BS4/BS6, ABS or colour, no part numbers, no supersession, no diagrams. It's an accessories/performance shop that also sells some spares. Boodmo's catalogue depth is missing there.

## 3. Familiarity map: Boodmo user → our screen

A Boodmo user should find each thing where they expect it:

| They look for… | Boodmo has | We put |
|---|---|---|
| Search | Big box, home hero + header | Same. Hero search + header search on every page |
| Their vehicle | "My Garage" | **"My Garage"** with the same name. Bike chip in the header ("🏍 Classic 350 · 2023 ▾") |
| OEM vs aftermarket | "Origin: OEM/Aftermarket" filter + badge | **"Genuine RE" / "OEM-supplier" / "Aftermarket"**, the same 3-way idea, plain words |
| "Will it fit?" | "Check Compatibility" button | **Automatic fitment banner** (no click needed when a bike is active) + the same compatibility table |
| Part number | Shown on the page, masked on cards | Same (masked on cards, full on the product page) |
| Cheaper equivalent | "Replacements from ₹96" | **"Alternatives from ₹X"**, same position |
| Diagram | "View OEM Catalog" (other site), under the part number grid | **"See all parts in <section>"**, the same position, built in: same tab, no car to choose, this part already selected |
| Section table | One row selected; hover marks the drawing; no cart state | Same selection and hover. **Our addition:** a row shows "N in cart". Adding stays on the page (Boodmo jumps to the cart) |
| Service parts | "Open Service Kit" | **"Service kit"** on the bike page |
| Delivery | Pincode "Deliver to" | Same |
| Sellers | "Offers provided by N sellers" table | Same |
| Returns | "10 Days Assured Return" | Shown the same way (policy TBD with distributors) |

## 4. Strict structure parity (user decision, 2026-12-09)

Follow Boodmo's layout and catalogue buying steps strictly, in **light mode**, with **our own colours and name**, and a more careful, premium finish. No animation. Mobile structure as observed on boodmo.com on 2026-12-09:

| Screen | Order we follow |
|---|---|
| Header | Menu (drawer), logo, search, cart. Search row open on home and search; an icon on inner pages. Saved bike always visible |
| Home | Select-your-bike card → search by category (View all) → shop by bike → how the shop works |
| Listing | Breadcrumb, result count, cards (picture, name, price, MRP, % off, masked part no.), **Sort \| Filters** bar at the bottom (sidebar on desktop) on search. Category pages filter by the bike bar only (decision 016) |
| Product | Part number \| category grid → fitment → **Check compatibility** → Deliver to → delivery and GST box → **Offers from N sellers** with Add to cart \| Buy now → specification → where it sits → compatible bikes |
| Bike page | Spec grid → variant and paint → **Spare parts catalogue** with a filter box and category tiles |
| Catalogue | Section list with a filter box → drawing with numbered hotspots and the parts table |

**Left out on purpose:** seller ratings, "boodmo's Choice", app banners, an assured-return line (return window not agreed), stock counts, price history, promo carousel, and the floating support tab (no support channel yet). Add each only when the real thing exists.

## 5. Don'ts

- Don't copy Boodmo's or Sparify's colours, logo shapes or trade dress. Same **patterns**, our own **identity**
- Don't copy RE's trade dress (logo, wordmark, the "Made Like a Gun" style). We are independent (PRODUCT.md)
- No made-up social proof ("1 lakh+ riders"), fake timers, or fake "only 2 left"
- No blocking pop-ups on first visit (pincode modal, newsletter, video autoplay)

## Sources
- https://boodmo.com · https://oriparts.com
- https://www.sparify.co/ · https://www.sparify.co/collections/royal-enfield · https://www.sparify.co/products/bmc-air-filter-fm01070-for-royal-enfield-interceptor-650-continental-gt-650
