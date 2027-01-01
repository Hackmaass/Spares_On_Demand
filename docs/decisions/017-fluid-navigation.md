# 017: Fluid navigation, and a price note under every price

Date: 2026-12-22. Status: built on branch `ui-polish`. Adds to [015](015-site-motion.md); replaces the loading page of [013](013-boot-animation.md); extends [014](014-price-list.md).

## Why
The owner found moving around the site not fluid, and asked for more animation, "Prices may vary" under every price, and for parts without a price to keep the way to get one from the shop on WhatsApp.

The cause was mostly waiting, not missing animation: every search was a full page load that replayed the 2.4 s logo intro, every page change first swapped to an empty loading page, and filters, cart buttons and Add showed nothing until the server answered.

## Navigation
- **Search** no longer reloads the site, so no intro. Without scripts it is still an ordinary form.
- **`components/nav-feedback.tsx`**, once in the layout, serves every link. It loads the page while the mouse rests on a link (70 ms; 150 ms since [022](022-hosting-usage.md)), shows a red line at the top when pressed, and closes the menu so it slides away.
- **The page you are on stays** until the next one is ready. `app/loading.tsx` is gone. After 0.7 s the logo loader appears over the current page (not in the first two seconds after a full load: [018](018-performance.md)).
- **Trade-off:** pages loaded early cost some extra server requests, on desktop only (on touch a finger landing is often just a scroll). If hosting usage matters, raise the 70 ms or remove `pointerover`. A saved bike or cart change clears what was loaded early.

## Motion added (CSS, plus one Web Animations call)
- New page: heading slides in, tiles rise in a quick wave. In-page lists (`?g=`, filters) fade in.
- Add to cart: the button turns into a spinner, then a tick, at the same width; a red dot travels to the cart, whose count nudges as it lands; the toast now leaves softly too.
- Cart: quantity, line price and Remove answer at once (`features/cart/lines.tsx`) and go back with a message if the save fails; a removed row closes.
- Desktop links get a growing underline; tile icons and arrows lean on hover. An open sheet no longer shifts the page sideways.
- Unchanged rules: fit, prices and part numbers have no motion of their own, no scroll-reveal, and reduced motion drops every movement above.

## Prices
- `components/price.tsx` is the one price tag: amount, MRP, "Prices may vary" under it. Used on list rows, cards, the part page's phone bar and the cart; the part page's large price has the same line.
- A part with no price shows **Price on WhatsApp** in the same place and **Ask price on WhatsApp** on its page. The message names the part and its number, nothing about the buyer. Adding it to the cart and sending an order request still works.
- The owner confirmed the shop's number (2026-12-22).

## Touch and phones (same day)
- The menu and the bottom sheets can be pushed back out with a finger (`components/sheet-swipe.tsx`): 35% of the way or a flick closes, less springs back. Scrolling inside them and the close buttons work as before.
- A pressed list row answers the finger; the toast and footer clear the iPhone home bar; the header fits 320 px phones, which used to scroll sideways; the search box no longer autocorrects part numbers; a phone held sideways gets a flatter price bar.
- iOS 16 and older have no popovers: the menu and the bike sheet stay hidden there. Shopping still works through the pages themselves (home has its own bike form).
- The browser tests also run on Safari's engine at iPhone size (`iphone` project; needs `pnpm exec playwright install webkit` once).

## Not done
- The service kit and drawing lists still show no prices (014).
- Not tested on a real phone.
