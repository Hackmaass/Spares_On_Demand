import type { MetadataRoute } from "next";
import { INDEXABLE, SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/staff", "/cart", "/checkout", "/account", "/garage", "/search"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
