# 009: A drawing viewer that behaves like a photo viewer

Date: 2026-12-17. Status: built on branch `browse-declutter`; gestures need a real-phone check.

## Why
The old viewer scrolled a 3x-zoomed drawing inside a small box (so one finger either panned the box or scrolled the page), zoomed only with +/- buttons at the top, and showed no sign of what was tappable. Owner asked for the familiarity of viewing images (2026-12-17).

## Decisions
- **Inline: the whole drawing, no scrolling inside it.** Tap it to open full screen. On a phone the numbers are too small to hit inline, so the tap opens the viewer; on larger screens the hover and tap numbers stay.
- **Full screen** (native `<dialog>`: Esc, focus kept, focus returned): pinch, two-finger pan, drag with momentum, double-tap to zoom in around the point and again to fit, mouse wheel. Flick sideways = next or previous drawing, flick down = close, Back closes. Numbers are rings with 48 px hit areas that keep one size at any zoom (a small dot while the whole drawing is in view). Zoom buttons remain (a single-pointer alternative to pinching).
- **Bottom sheet, three heights** (chosen part with the one red Add / half the list / the whole list). Drag the handle or tap it. Choosing from the list centres that number and returns to the lowest height. The list scrolls natively at the upper heights; dragging works on the handle only, so the two never fight.
- **Row buttons are outlined; red is the sheet's Add.**
- **Pure maths in `zoom-math.ts`** (fit, clamp, zoom around a point, zoom cap from the picture's own pixels) with tests; the gesture code writes `transform` straight to the element, with no React state per move.
- **Shop without a bike**: see `docs/dev/04` section 9.

## Motion exception (owner said "Go for it" to a plan that stated it)
The "no animation" rule (2026-12-09) stays, except: finger-tracking (no easing at all), the sheet settling into a height, double-tap zoom and the settle after a swipe: 180 ms ease-out, and instant under `prefers-reduced-motion` (momentum is also skipped then). Nothing else moves. DESIGN.md's Still Surface Rule still needs impeccable's documenter to record this: DESIGN.md is not hand-edited.

## Limits
- The drawings were rendered at 130 dpi, so zoom stops at 1.5x the picture's own pixels (never below 2.5x). Re-render at a higher dpi for more zoom (bigger files).
- The sheet does not collapse when you drag the list down from its top; only the handle drags.
- Pinch, momentum and the on-screen keyboard are checked in Chrome with touch emulation and a two-finger CDP pinch, not on a phone. iPhone Safari is untested.
