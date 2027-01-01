# 022: Fewer requests and less traffic per visit

Date: 2027-01-01. Status: built on branch `policies-and-faq`, at the owner's request. Changes [017](017-fluid-navigation.md) (when a page is loaded early) and adds to [018](018-performance.md).

## Why
The hosting account went over two free monthly limits (traffic between the CDN and the server, and CDN requests) and was close to three more (picture sizes made, processor time, server calls). Limits are shared by every project in the account.

Measured on the live site: one page view sent 36 to 135 requests, and most were Next.js asking about every link that scrolled into view. Every page here depends on the saved bike and cart, so those answers were nearly empty.

## What changed
- **Links:** every link uses `components/link.tsx`, which does not load pages early; lint refuses `next/link` elsewhere. A page still loads while the mouse rests on its link, after 150 ms instead of 70. A mouse that has not moved since a click no longer loads whatever lands under it.
- **Logos, pictures, site icon:** browsers keep them for a week instead of asking again on every full load. File names do not change with their content, so **a replaced picture can take a week to show to someone who has the old one**; give it a new name to show it at once.
- **Picture sizes:** five widths (128, 256, 384, 640, 1080) instead of fifteen, kept 31 days. No picture is wider than 900 px. A wider one, such as a large photo for /about, needs a size added in `next.config.ts`.
- **Crawlers** do not get the logo intro, which was over 40% of a page's bytes. People see it as before.
- **robots.txt** keeps crawlers off `?h=`, `?all=` and `?sort=`: the same pages again, whose canonical is the plain address in the sitemap.
- **/favicon.ico** answers with the site icon instead of the whole "not found" page.

## Left alone
- Caching whole pages at the CDN: a cached page could show one rider's fitment to another. It needs the bike and cart moved out of the server-made page first.
- Blocking crawlers: most bring buyers. Vercel's firewall can block the rest without a code change.
