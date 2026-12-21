import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// "@" as in tsconfig, so a test can import a page to read its metadata
export default defineConfig({ resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }, test: { include: ["src/**/*.test.ts"] } });
