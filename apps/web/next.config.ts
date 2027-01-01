import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // a phone on the same Wi-Fi can run the app under `next dev`; without this its scripts are blocked
  allowedDevOrigins: Object.values(networkInterfaces()).flat().flatMap((i) => (i?.family === "IPv4" && !i.internal ? [i.address] : [])),
  // the dev badge sits on top of the phone's bottom bar
  devIndicators: false,
  // the in-process Postgres used for local dev and tests loads its own files; bundling it breaks that
  serverExternalPackages: ["@electric-sql/pglite"],
  // pages and the drawing route read these from disk, so a deploy must carry them
  outputFileTracingIncludes: { "/**": ["./private/diagrams/**"] },
  // PGlite is for `next dev` and tests only; keep its 27 MB out of the deployed functions (production uses DATABASE_URL=postgres://)
  outputFileTracingExcludes: { "/**": ["./node_modules/@electric-sql/**"] },
  poweredByHeader: false,
  // each size of each picture is one billed transformation. No picture is wider than 900 px, so larger sizes were the same picture again
  images: { deviceSizes: [640, 1080], imageSizes: [128, 256, 384], minimumCacheTTL: 2678400 },
  // browsers and crawlers ask for it unprompted; without this each one gets the whole "not found" page
  rewrites: async () => [{ source: "/favicon.ico", destination: "/icon.png" }],
  headers: async () => [{
    source: "/(.*)",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ],
  }, {
    // otherwise browsers re-check these on every full page load. File names do not change with their content, so a replaced picture can take a week to show
    source: "/:file((?:accessories|brand)/.+\\.(?:png|jpg|svg)|icon\\.png|apple-icon\\.png|favicon\\.ico)",
    headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
  }],
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
