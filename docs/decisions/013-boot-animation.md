# 013: The logo assembles itself: a boot screen and a loading screen

Date: 2026-12-21. Status: built on branch `performance-accessories`; needs a look on a real iPhone (Safari) and a real Android phone.

**2026-12-22:** the separate loading page is replaced by the same mark over the current page, see [017](017-fluid-navigation.md).

## Why
The owner liked how the logo assembles itself in the launch video ("Spares on Demand launch - Back in Black") and asked for that animation as the loading screen and as a boot screen, on both mobile and desktop. This overrides the 2026-12-09 "no animation" rule for these two moments only.

## Decisions
- **(Superseded by [015](015-site-motion.md): motion is now allowed across the site, and the intro plays on every open.) The rest of the site stays still.** The exception is the boot screen and the loading screen. Entrance animations, scroll effects, hover lift and animated art elsewhere remain banned; the narrow gesture exception of [009](009-photo-style-drawing-viewer.md) stands.
- **Boot screen** (`src/components/boot`): the first page of a visit only. Black, about 2.4 s, then it fades. The logo's six parts start apart with red leader tags and draw their outline, a red scan line crosses, the parts slide together, the outline fills, then the wordmark wipes in with corner brackets. Tap, any key or the Skip intro button ends it at once.
- **Loading screen** (`src/app/loading.tsx`): the mark alone, in brand red and black, on the light page. It waits 0.3 s before it starts, so a page that arrives at once never shows it, and it ends assembled; it does not loop.
- **The real logo, not a video.** The six parts are the six paths of `public/brand/sod-logo.svg` (`tools/logo_paths.py` writes `logo-paths.ts`). Pure SVG and CSS (`globals.css`, "Brand intro"): no video, no library, no script needed to play or to finish. The 108 MB source video is not in the repo.
- **Once per visit, decided on the server.** A session cookie `sod_boot` (no personal data) is set when the intro starts. With it, the layout renders none of the intro's markup. Without scripts the CSS still ends the intro, so nobody is stranded on it.
- **Reduced motion**: no boot screen at all, and the loading screen is the finished mark.
- **Accessibility**: the art is `aria-hidden`; only the Skip intro button is announced. It is on screen for under 5 s (WCAG 2.2.2) and has no flashing (2.3.1).
- **Timing and curves**: strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)`; `transform`, `opacity`, stroke and fill only.
- **Tests**: `tests/boot.spec.ts` (first visit, skip by tap and key, once per visit, reduced motion, scripts off), unit tests in `src/components/boot`. Every other E2E spec starts with the `sod_boot` cookie set (`playwright.config.ts`).

## Trade-off the owner should know
The intro shows on whatever page a visit starts on, including a part page reached from Google, and delays it by up to 2.4 s unless skipped. If search visitors bounce, limit it to the home page: render `BootScreen` only there.

## Not done
- `DESIGN.md` still says "no transitions or animation" (The Still Surface Rule); regenerate it with impeccable's documenter rather than by hand.
- Not tested on iOS Safari (the wordmark wipe uses CSS `clip-path` on an SVG group; if unsupported the wordmark simply appears without the wipe).
