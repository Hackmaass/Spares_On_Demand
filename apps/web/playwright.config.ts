import { defineConfig, devices } from "@playwright/test";

// Uses the installed Chrome, so there is no browser download. The dev server also serves the local drawings.
export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 2,
  use: { baseURL: "http://localhost:3123", channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 360, height: 740 } } },
    { name: "desktop", use: { viewport: { width: 1366, height: 800 }, channel: "chrome" } },
  ],
  webServer: { command: "pnpm dev --port 3123", url: "http://localhost:3123", reuseExistingServer: true, timeout: 120_000 },
});
