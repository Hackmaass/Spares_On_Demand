import type { MetadataRoute } from "next";
import { INDEXABLE, SITE_URL } from "@/lib/seo";

// the same pages again with a part highlighted or another sort or filter: their canonical is the plain address, which the sitemap has
const REPEATS = ["h", "all", "sort"].flatMap((name) => [`/*?${name}=`, `/*&${name}=`]);

export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/staff", "/cart", "/checkout", "/account", "/garage", "/search", ...REPEATS] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
