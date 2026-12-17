import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { sitemapPaths } from "@/server/seo";

// no lastModified: the catalogue has no honest change date per page, and a made-up one teaches Google to ignore the field
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }));
}
