import { expect, test, type Page } from "@playwright/test";

// Motion (decision 015). These check that it is there, that it is quiet where it must be, and that reduced motion drops the movement.
const FILTER = "/parts/575139-f-filter-comp-engine-oil";
const running = (page: Page, selector: string) =>
  page.evaluate((sel) => Array.from(document.querySelector(sel)?.getAnimations() ?? []).map((a) => (a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName), selector);

test("the menu drawer slides in, and with reduced motion it only fades", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeVisible();
  // right after opening, the slide is a live transition on `translate`
  expect(await running(page, "#menu")).toContain("translate");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeVisible();
  expect(await running(page, "#menu")).not.toContain("translate");
});

test("a part's fit chip and price are never animated", async ({ page, context }) => {
  await context.addCookies([{ name: "sod_bike", value: "continental-gt-650-bs6", url: "http://localhost:3123" }]);
  await page.goto(FILTER);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.locator(".fit").count()).toBeGreaterThan(0);
  const moving = await page.evaluate(() => Array.from(document.querySelectorAll(".fit, .partno")).flatMap((el) => el.getAnimations({ subtree: true })).length);
  expect(moving).toBe(0);
});

test("adding to cart nudges the header count, and a plain page load does not", async ({ page }) => {
  await page.goto(FILTER);
  await page.getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Added to cart" })).toBeVisible();
  await expect(page.locator("header .cart-bump")).toHaveText("1");
  await page.reload();
  await expect(page.locator("header .cart-bump")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /cart/i }).first()).toBeVisible();
});

test("changing page fades the new page in; the first load does not", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main .page-fade")).toHaveCount(0);
  await page.locator('main a[href^="/c/"]').first().click();
  await expect(page).toHaveURL(/\/c\//);
  await expect(page.locator("main .page-fade")).toHaveCount(1);
});

test("with reduced motion a pressed button does not scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(FILTER);
  const btn = page.getByRole("button", { name: /^Add to cart/ }).first();
  await btn.hover();
  await page.mouse.down();
  expect(await btn.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await page.mouse.up();
});
