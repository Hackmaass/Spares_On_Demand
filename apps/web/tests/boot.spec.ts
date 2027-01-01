import { expect, test } from "@playwright/test";
import { sound } from "./helpers";

// every other spec runs with the boot cookie already set (playwright.config.ts); these start as a first-time visitor
test.use({ storageState: { cookies: [], origins: [] } });

const overlay = "[data-boot]";
// the overlay is marked armed in the effect that attaches tap and key skipping, so once it is, skipping is live
const armed = (page: import("@playwright/test").Page) => page.locator(`${overlay}[data-armed]`).waitFor();

test("boot screen: plays on every full page load and leaves by itself", async ({ page }) => {
  await page.goto("/categories");
  const boot = page.locator(overlay);
  await expect(boot).toBeVisible();
  // the logo is decoration: six parts of the mark and the wordmark, hidden from assistive tech
  await expect(boot.locator("svg[aria-hidden='true'] .asm-part")).toHaveCount(6);
  // it covers the whole screen and takes the taps, so nothing behind it is hit by accident
  const box = await boot.boundingBox();
  const vp = page.viewportSize()!;
  expect(box!.width).toBe(vp.width);
  expect(box!.height).toBe(vp.height);
  expect(await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("[data-boot]"))).toBe(true);
  const skip = boot.getByRole("button", { name: "Skip intro" });
  expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

  // no script needed to finish: the CSS timeline ends it (about 2.4 s)
  await expect(boot).toBeHidden({ timeout: 6000 });
  await sound(page);

  // every open plays it: a reload, a new address typed in
  await page.reload();
  await expect(page.locator(overlay)).toBeVisible();
  await page.goto("/");
  await expect(page.locator(overlay)).toBeVisible();
});

test("boot screen: moving between pages inside the site does not replay it", async ({ page }) => {
  await page.goto("/");
  await armed(page);
  await page.locator(overlay).click({ position: { x: 40, y: 200 } });
  await expect(page.locator(overlay)).toBeHidden({ timeout: 1500 });
  await page.locator('main a[href^="/c/"]').first().click();
  await expect(page).toHaveURL(/\/c\//);
  await expect(page.locator(overlay)).toHaveCount(0);
});

test("boot screen: a visitor with the skip cookie (the test suite) gets none", async ({ page, context }) => {
  await context.addCookies([{ name: "sod_boot", value: "1", url: "http://localhost:3123" }]);
  await page.goto("/");
  await expect(page.locator(overlay)).toHaveCount(0);
});

test("boot screen: a tap skips it and goes no further, and so does any key", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(overlay)).toBeVisible();
  await armed(page);
  await page.locator(overlay).click({ position: { x: 40, y: 200 } });
  await expect(page.locator(overlay)).toBeHidden({ timeout: 1500 });
  await expect(page).toHaveURL(/\/$/);

  // the next open: any key skips
  await page.goto("/");
  await expect(page.locator(overlay)).toBeVisible();
  await armed(page);
  await page.keyboard.press("Escape");
  await expect(page.locator(overlay)).toBeHidden({ timeout: 1500 });
});

test("boot screen: reduced motion gets no intro", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(overlay)).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("boot screen: with scripts off it still ends by itself, so nobody is stranded on it", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3123" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(overlay)).toBeVisible();
  await expect(page.locator(overlay)).toBeHidden({ timeout: 6000 });
  await context.close();
});

test("boot screen: crawlers get the page without it", async ({ request }) => {
  const html = async (agent: string) => (await request.get("/categories", { headers: { "User-Agent": agent } })).text();
  const crawler = await html("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)");
  expect(crawler).not.toContain("data-boot");
  expect(crawler).toContain("<h1");
  expect(await html("Mozilla/5.0 (Linux; Android 16; Pixel 7) Chrome/140.0 Mobile Safari/537.36")).toContain("data-boot");
});
