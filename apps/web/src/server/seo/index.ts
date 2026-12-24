// Every public page a search engine should know about. Private pages (cart, checkout, orders, garage, search, admin) are left out.
import { ACCESSORIES, ACCESSORY_CATEGORY, TYPES } from "../accessories";
import { CONFIGS } from "../bike";
import { CATEGORIES, figuresFor, parts } from "../catalog";

export function sitemapPaths(): string[] {
  return [
    "/",
    "/categories",
    "/about",
    ...CATEGORIES.map((c) => `/c/${c.id}`),
    ...CONFIGS.flatMap((c) => [
      `/bike/${c.id}`,
      `/bike/${c.id}/diagrams`,
      ...figuresFor(c.id).map((f) => `/bike/${c.id}/diagrams/${f.id}`),
    ]),
    ...TYPES.map((t) => `/c/${ACCESSORY_CATEGORY}?type=${t.id}`),
    ...ACCESSORIES.map((a) => `/accessories/${a.id}`),
    ...parts.map((p) => `/parts/${p.slug}`),
  ];
}
