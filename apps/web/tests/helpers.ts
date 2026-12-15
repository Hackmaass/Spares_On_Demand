import { expect, type BrowserContext, type Page } from "@playwright/test";

export const GT = "continental-gt-650-bs6";
export const FILTER_PART = "575139/F";

/** Signs in through the test-only credentials login (E2E_LOGIN=1 in playwright.config.ts). Google cannot run in tests. */
export async function signIn(page: Page, email: string) {
  const { csrfToken } = await (await page.request.get("/api/auth/csrf")).json();
  const res = await page.request.post("/api/auth/callback/credentials", { form: { csrfToken, email, callbackUrl: "/" } });
  expect(res.ok()).toBe(true);
}

/** A fresh account per test: the database lives as long as the dev server, and each account may hold only 5 open requests. */
export const newEmail = (who = "rider") => `${who}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@e2e.test`;

/** Puts parts straight into the cart cookie. `lines` are [partNo, qty]. */
export const fillCart = (context: BrowserContext, lines: [string, number][]) =>
  context.addCookies([{ name: "sod_cart", value: JSON.stringify(lines.map(([p, q]) => ({ p, s: "t1", q }))), url: "http://localhost:3123" }]);
