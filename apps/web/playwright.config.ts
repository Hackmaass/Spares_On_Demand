import { defineConfig, devices } from "@playwright/test";

// Uses the installed Chrome, so there is no browser download. The dev server also serves the local drawings.
export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 2,
  use: {
    baseURL: "http://localhost:3123",
    trace: "retain-on-failure",
    // the boot screen plays once per visit and would sit over every test; tests/boot.spec.ts opts out and starts as a first-time visitor
    storageState: { cookies: [{ name: "sod_boot", value: "1", domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" }], origins: [] },
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 360, height: 740 } } },
    // Safari's engine: once per machine, `pnpm exec playwright install webkit`
    { name: "iphone", use: { ...devices["iPhone 13"] } },
    { name: "desktop", use: { viewport: { width: 1366, height: 800 }, channel: "chrome" } },
  ],
  webServer: {
    command: "pnpm dev --port 3123",
    url: "http://localhost:3123",
    reuseExistingServer: true,
    timeout: 120_000,
    // an in-memory database and the test-only login; none of this exists on the live site (see src/server/auth)
    env: {
      DATABASE_URL: "pglite:",
      AUTH_SECRET: "e2e-only-secret",
      AUTH_TRUST_HOST: "true",
      AUTH_GOOGLE_ID: "e2e",
      AUTH_GOOGLE_SECRET: "e2e",
      E2E_LOGIN: "1",
      DATA_KEY: "ZTJlLW9ubHkta2V5LTMyLWJ5dGVzLWxvbmctISEhISE=",
      ADMIN_EMAILS: "client@e2e.test",
      ORDER_WHATSAPP: "919999900000",
      NEXT_PUBLIC_PRICES: "",
    },
  },
});
