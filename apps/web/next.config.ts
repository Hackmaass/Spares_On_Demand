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
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
