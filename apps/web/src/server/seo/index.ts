// Every public page a search engine should know about. Private pages (cart, checkout, orders, garage, search, admin) are left out.
import { ACCESSORIES, ACCESSORY_CATEGORY, TYPES } from "../accessories";
import { CONFIGS } from "../bike";
import { CATEGORIES, figuresFor, parts } from "../catalog";

/** One sitemap file per kind of page, so Search Console shows which kind is not being indexed. Each name is the file's: /sitemap/<name>.xml */
export const SITEMAPS: Record<string, () => string[]> = {
  pages: () => [
    "/",
    "/categories",
    "/about",
    "/policies/terms",
    "/policies/privacy",
    ...CATEGORIES.map((c) => `/c/${c.id}`),
    ...TYPES.map((t) => `/c/${ACCESSORY_CATEGORY}?type=${t.id}`),
  ],
  bikes: () => CONFIGS.flatMap((c) => [`/bike/${c.id}`, `/bike/${c.id}/diagrams`]),
  diagrams: () => CONFIGS.flatMap((c) => figuresFor(c.id).map((f) => `/bike/${c.id}/diagrams/${f.id}`)),
  accessories: () => ACCESSORIES.map((a) => `/accessories/${a.id}`),
  parts: () => parts.map((p) => `/parts/${p.slug}`),
};
