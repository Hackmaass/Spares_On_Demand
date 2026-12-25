import { SITE_URL } from "@/lib/seo";
import { SITEMAPS } from "@/server/seo";

export const dynamic = "force-static";

/** The index of the sitemap files (sitemap/[file]/route.ts). A plain route, because Next's own sitemap.ts can split files but not index them. */
export function GET() {
  const files = Object.keys(SITEMAPS).map((name) => `<sitemap><loc>${SITE_URL}/sitemap/${name}.xml</loc></sitemap>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${files}</sitemapindex>`, { headers: { "Content-Type": "application/xml" } });
}
