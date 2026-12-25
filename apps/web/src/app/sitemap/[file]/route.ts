import { SITE_URL } from "@/lib/seo";
import { SITEMAPS } from "@/server/seo";

// only the files named here exist; any other name is a 404
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SITEMAPS).map((name) => ({ file: `${name}.xml` }));

// no lastmod: the catalogue has no honest change date per page, and a made-up one teaches Google to ignore the field
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const paths = SITEMAPS[(await params).file.replace(/\.xml$/, "")]();
  const urls = paths.map((path) => `<url><loc>${SITE_URL}${path === "/" ? "" : path.replaceAll("&", "&amp;")}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`, { headers: { "Content-Type": "application/xml" } });
}
