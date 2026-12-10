import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pages and the drawing route read these from disk, so a deploy must carry them
  outputFileTracingIncludes: { "/**": ["./private/diagrams/**"] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
