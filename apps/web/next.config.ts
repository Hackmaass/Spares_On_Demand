import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Royal Enfield's drawings stay on this machine: never bundled into a deploy (docs/decisions/001)
  outputFileTracingExcludes: { "/**": ["./private/**"] },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
