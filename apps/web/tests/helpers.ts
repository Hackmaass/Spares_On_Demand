import AxeBuilder from "@axe-core/playwright";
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

/** Puts parts in the cart and sends the request (a fresh page is a fresh phone: no login). Returns the order page's id from the success URL. */
export async function sendRequest(page: Page, context: BrowserContext, what: number | [string, number][] = 1): Promise<string> {
  await fillCart(context, typeof what === "number" ? [[FILTER_PART, what]] : what);
  await page.goto("/checkout");
  const v = { "Full name": "Test Rider", "Mobile number": "9876543210", Pincode: "411001", City: "Pune", "House number and street": "1 Test Street", State: "Maharashtra" };
  for (const [label, value] of Object.entries(v)) if (!(await page.getByLabel(label).inputValue())) await page.getByLabel(label).fill(value);
  await page.getByRole("button", { name: "Send order request" }).click();
  await page.waitForURL(/\/checkout\/success\/[0-9a-f-]{36}$/);
  return page.url().split("/").pop()!;
}

/** No serious or critical accessibility violations, and nothing wider than the screen. */
export async function sound(page: Page) {
  // page and sheet fades are real: let them finish, so axe measures the colours people end up seeing
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))));
  // scan from the top: a sticky header or bottom bar over a scrolled row is not a small target
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "horizontal overflow").toBeLessThanOrEqual(0);
}

/** Waits until links and search forms are handled inside the site (NavFeedback). Before that a submit is an ordinary page load; Safari's engine gets there well after the network is quiet. */
export async function navReady(page: Page) {
  await page.waitForFunction(() => Object.keys(document.querySelector(".nav-line") ?? {}).some((k) => k.startsWith("__react")));
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 100)))); // its effects run after the paint
}
