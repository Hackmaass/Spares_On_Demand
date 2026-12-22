# 018: Performance pass

Date: 2026-12-22. Status: done at the owner's request.

Measured on the production build with Chrome at 390 px, a processor slowed 4 times, 1.6 Mbps and 150 ms delay; the middle of 3 runs.

| | Before | After |
|---|---|---|
| Data before the page settles, home / part / search | 613 / 605 / 562 KB | 399 / 390 / 348 KB |
| Main content shown, drawing page | 2.96 s | 2.20 s |
| Main content shown, performance accessories | 2.38 s | 1.05 s |
| Main content shown, other pages | about 1 s | about 1 s |
| JavaScript before the page settles | 174-183 KB | 161-164 KB; drawing page 171 KB, 1 over the target |
| Layout movement, home | 0.035 | 0 |
| Slowest tap tried | not measured | under 180 ms |

## What changed
- **Fonts:** Archivo is served from `apps/web/src/app/fonts`, cut to the weights, widths and characters the site uses: 272 KB to 70 KB. `tools/subset_font.py` makes the files. A style outside those ranges, or another script such as Hindi, needs it run again (Hindi needs another font anyway).
- **Drawings:** the main drawing loads first. Vercel's edge may keep a drawing until the next deploy, so turning drawings off ([003](003-publish-drawings.md)) still works by redeploying; a browser may show its own copy for up to an hour.
- **Accessories:** the first picture no longer waits to be scrolled to.
- **Logo loader:** its outlines (14 KB) load two seconds after the page starts, not with it, so they are postponed, not saved. Before that a slow page shows only the red line.
- **Menu and footer logo:** no longer competes with the first screen.
- **Headers:** three standard security headers added (no sniffing, no framing, short referrer); the "powered by" one removed.

## Left alone
- Smaller drawings for phones: they need an image library at run time, and the page meets its target without them.
- Page caching: pages depend on the saved bike and cart, and the server answers in 10 to 30 ms on the development machine.
- The logo intro covers the first moments of every full load by the owner's choice ([015](015-site-motion.md)); the times above are for the page beneath it.
