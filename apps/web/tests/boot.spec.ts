import { expect, test } from "@playwright/test";
import { sound } from "./helpers";

// every other spec runs with the boot cookie already set (playwright.config.ts); these start as a first-time visitor
test.use({ storageState: { cookies: [], origins: [] } });

const overlay = "[data-boot]";
// the intro's cookie is set in the same effect that arms tap and key skipping, so once it exists skipping is live
const armed = (page: import("@playwright/test").Page) => page.waitForFunction(() => document.cookie.includes("sod_boot"));

test("boot screen: plays on the first page of a visit, leaves by itself, and does not come back", async ({ page }) => {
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

  // later pages and reloads of the same visit start straight on the page
  await page.reload();
  await expect(page.locator(overlay)).toHaveCount(0);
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

  // a fresh visit: any key skips
  await page.context().clearCookies();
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
