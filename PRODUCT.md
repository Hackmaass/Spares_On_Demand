# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(An Android app follows after the web launch. It is a separate surface with its own platform record when it starts; the web app is not a wrapper for it.)

## Stack

Delegated (2026-12-08). The user chose "your recommendation", then added a binding constraint: **one person (the founder) builds and runs everything, so it must be easy to scale, run and keep organised.** Chosen stack:
- **One Next.js (App Router) + TypeScript app** containing the storefront, seller portal, admin and a `/api/v1` REST API (for Android later), on **Vercel** (Mumbai)
- **Supabase** (Mumbai): Postgres (data + full-text search + job queue), Storage, backups. Drizzle ORM, Zod validation, Tailwind + Radix UI
- **India services:** Razorpay (UPI/cards/EMI/COD, refunds, payouts), Shiprocket (shipping), MSG91 (OTP), a WhatsApp BSP (order updates), Resend (email), Sentry, PostHog
- Android: PWA first, then Expo (React Native) on the same API
- No separate services, Redis or search server until a named signal (see `docs/dev/08-architecture.md` §6)

Full reasoning: `docs/dev/08-architecture.md`.

## Users

Riders and mechanics matter equally (user, 2026-12-09: "a market for the mechanics and bike owners").

1. **The Royal Enfield rider** buying for their own bike. They do some DIY or take parts to a local mechanic, and they're often out of warranty or buying accessories and service parts. Usually on a phone, often not sure of the part's name, and afraid of buying the wrong one.
2. **Independent mechanics and workshops**, who order often, by part number, for many bikes. Served by fast part-number search, diagrams and reorder. They don't get a separate mode in v1.
3. **Sellers:** RE genuine-parts distributors and dealers (the founder has contacts), later aftermarket sellers. They use the seller portal.
4. **Internal catalogue team:** maintains the vehicle tree, fitment data, diagrams and VIN patterns in the admin tool.

Many users already know **Boodmo** (cars), and mechanics and regular buyers are used to it. The user's instruction (2026-12-09) is to **follow Boodmo's UI/UX and catalogue shopping mechanics strictly**, and to be "very similar, but better and more premium". The structure to follow, and what we leave out, is in `docs/dev/01-reference-teardown.md` §4.

## Product Purpose

A marketplace for motorcycle spare parts, **Royal Enfield first** (other makes are listed as coming soon until their catalogue is imported; see `docs/decisions/011-multi-make.md`), at Boodmo's depth for each make we carry. The job: *"Get me the right part for my exact bike, genuine if possible, delivered, with no guessing."* Success means the shown fitment ("Fits / Doesn't fit / Check") is right, wrong-part returns stay low (target < 2%), and riders come back for each service.

## Positioning

Boodmo covers cars and has no two-wheelers or RE. Shopify-style RE shops (e.g. sparify.co) list parts by model name only ("Confirmed fitment: Interceptor 650"). **We identify the exact bike (VIN or number plate → platform, variant, colour) and check fit at the part-number level, with frame-number breakpoints and supersessions.** We also show exploded diagrams built into the store and genuine parts from RE distributors.

## Operating Context

- Shopping happens mostly on mobile, sometimes in a workshop next to the bike, sometimes with the bike's RC (registration certificate) in hand
- Identification inputs: number plate, 17-character VIN/chassis no. (starts `ME3`), engine number, or picking model and year by sight
- RE part numbers look like `575139/F` (base + revision letter) or `RAN00033/B`
- Payments: UPI first, then cards, EMI, COD/partial COD. Delivery via courier aggregators, checked by pincode
- Planning docs: `docs/01–06`. Development docs: `docs/dev/`

## Capabilities and Constraints

- Catalogue-led marketplace: part number = product; sellers only attach offers
- Fitment engine works on a set of candidate configs (see `docs/03-part-selection-flow.md`)
- Parts catalogues held (2026-12-09): Bullet 350 ES (BS6), Classic 350 (BS3, BS6 dual and single ABS), Classic 500 (BS3), Continental GT 650 (BS6), Interceptor 650 (BS6), Himalayan (BS3, BS6), Meteor 350 (Fireball, Stellar, Supernova). The Thunderbird and retired-models books need their own reader. No Hunter parts book is held (that file is an owner's manual)
- India only, INR, GST invoices, DPDP Act 2023 (consent, data minimisation for VIN and plate data)
- MVP platforms are undecided (UCE vs newer J/650/450) until distributor sales data arrives
- Diagram copyright: RE diagrams can't be copied without a licence; plan to redraw (legal advice pending)
- Distributors' right to sell online / outside their territory is unconfirmed

## Brand Commitments

- Brand name: **Spares on Demand** (confirmed by user 2026-12-08)
- Must **not** imitate Royal Enfield's own branding (logo, wordmark, trade dress). We are an independent marketplace; "Royal Enfield" appears only as plain text to say what a part fits
- **Look (user, 2026-12-09):** light mode first; professional and premium; no themed art; purposeful, fluid motion allowed (user, 2026-12-21, decision 015), including the logo assembling as boot, loading and order-sending screen (013). An earlier arcade/pixel direction was rejected as "a toy market"
- No logo, voice guide or brand assets exist yet

## Evidence on Hand

- Research: `docs/01-boodmo-teardown.md`, sparify.co notes in `docs/dev/01-reference-teardown.md`
- No customers, reviews, order numbers, prices, or seller names yet. **Do not invent testimonials, "1 lakh+ riders" claims, ratings or stock figures in UI copy or mocks.** Use clearly fake placeholder data in mocks only

## Product Principles

1. **Fitment before everything.** Every part view answers "does this fit my bike?" before price
2. **Boodmo's layout and steps, our own identity.** Follow its structure and buying mechanics strictly; differ only where Royal Enfield needs it (paint, variants, VIN) or where Boodmo shows something we cannot honestly show
3. **Ask only what changes the answer.** No question, filter or form field that doesn't change which parts are shown
4. **Genuine is provable.** "Genuine RE" appears only with seller proof; origin is never ambiguous
5. **Mobile, one-handed, slow network.** Core flows work on a mid-range Android phone on 4G

## Accessibility & Inclusion

- WCAG 2.2 AA
- Many users read English as a second language: plain words, Hinglish synonyms in search, and icons always with labels
- Large touch targets for workshop use (gloves, greasy hands)
- Hindi UI is a later phase; build strings for i18n from day one
