# 015: Motion across the whole site; the logo intro on every open and when an order request is sent

Date: 2026-12-21. Status: built on branch `performance-accessories`. Supersedes the 2026-12-09 "no animation" rule and the "rest of the site stays still" line of [013](013-boot-animation.md).

## Why
The owner asked for animation on the whole website and more fluidity in the whole experience, and for the logo animation to play every time someone opens the site and when they send an order request.

## Decisions
- **Motion is allowed, with a job.** Each effect acknowledges an action, shows where something came from, or keeps a change from jumping. Nothing moves just to move.
- **Cheap and CSS-first.** No animation library. `transform`, `opacity`, colour and `clip-path` only, with the existing `--ease-out` curve. Entrances 200 to 350 ms, exits faster, press feedback 100 to 150 ms. No bounce. Never `transition: all`.
- **What moves:** sheets, the menu drawer and the lightbox slide and fade in and out; buttons and cards respond to hover (mouse only) and press; the add-to-cart toast slides in and the cart count in the header nudges; accordions open smoothly; page changes cross-fade where the installed Next and React support it.
- **What never moves:** fitment chips and panels (their final state is in the first paint, so "Fits" and "Doesn't fit" are never late), prices, part numbers, and the data in tables. No scroll-reveal on sections.
- **Content stays visible without script.** Entrance effects only animate from a state that is already the page's real state, so a failed script or a screenshot never sees a hidden page.
- **Reduced motion** (`prefers-reduced-motion: reduce`): movement goes, opacity and colour feedback stay. The logo intro does not play.
- **Logo intro on every open.** The boot screen now plays on every full page load (opening the site, a reload, arriving from a search result), not once per visit. Moving between pages inside the site does not reload the layout, so it does not replay. It is skipped by tap, any key or Skip intro, exactly as before. The `sod_boot` cookie is no longer set by the site; if present it still suppresses the intro (the test suite sets it). **Trade-off:** it holds up every first view by up to 2.4 s unless skipped, including a part page reached from Google. If that costs visitors, limit it to the home page.
- **Logo animation when an order request is sent.** From the moment "Send order request" is pressed on checkout until the browser leaves for WhatsApp, a full-screen sending screen plays the logo assembling with "Opening WhatsApp…". If the form has errors it goes away and the page shows them. It always ends by itself after a few seconds, so nobody is stranded on it when the phone returns from WhatsApp.

**Extended by [017](017-fluid-navigation.md) (2026-12-22):** navigation, cart and add-to-cart motion.

## Not done
- `DESIGN.md` still carries the old "Still Surface Rule"; regenerate it with impeccable's documenter once the motion is settled, not by hand.
- Not tested on a real iPhone.
