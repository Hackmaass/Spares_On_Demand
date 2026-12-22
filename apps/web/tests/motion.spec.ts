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

/** Set on the window, so it is gone if the browser ever loads a new document. */
const mark = (page: Page) => page.evaluate(() => { (window as unknown as { kept: boolean }).kept = true; });
const kept = (page: Page) => page.evaluate(() => (window as unknown as { kept?: boolean }).kept === true);

test("searching stays inside the site: no full reload, so no logo intro", async ({ page }) => {
  await page.goto("/");
  // before its scripts run, the form is an ordinary one
  await page.waitForFunction(() => Object.keys(document.querySelector("header")!).some((k) => k.startsWith("__react")));
  await mark(page);
  const box = page.getByRole("searchbox").filter({ visible: true });
  await box.fill("oil filter");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=oil\+filter$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("oil filter");
  expect(await kept(page)).toBe(true);
});

test("a slow page: the line answers at once, the old page stays, then the logo loader joins until the page is there", async ({ page }) => {
  await page.goto("/categories", { waitUntil: "networkidle" }); // before its scripts run, a link is an ordinary page load
  const title = await page.getByRole("heading", { level: 1 }).innerText();
  await page.route(/\/c\/engine/, async (route) => { await new Promise((r) => setTimeout(r, 4000)); await route.continue(); });
  await page.locator('main a[href="/c/engine"]').click({ noWaitAfter: true });
  await expect(page.locator(".nav-line[data-active]")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
  await expect(page).toHaveURL(/\/c\/engine/);
  await expect(page.locator(".nav-line[data-active]")).toHaveCount(0);
  await expect(page.getByRole("status", { name: "Loading" })).toHaveCount(0);
});

test("choosing a menu link closes the menu", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("#menu").getByRole("link", { name: "Categories" }).click();
  await expect(page.locator("#menu")).toBeHidden();
  await expect(page).toHaveURL(/\/categories$/);
});

test("the cart answers before the server does, and a removed row closes", async ({ page, context }) => {
  await context.addCookies([{ name: "sod_cart", value: JSON.stringify([{ p: "575139/F", s: "t1", q: 1 }, { p: "576029/C", s: "t1", q: 1 }]), url: "http://localhost:3123" }]);
  await page.goto("/cart");
  let hold = true;
  await page.route("**/cart", async (route) => {
    while (hold && route.request().method() === "POST") await new Promise((r) => setTimeout(r, 50));
    await route.continue();
  });
  const row = page.locator(".cart-row").first();
  await row.getByRole("button", { name: /^One more/ }).click();
  await expect(row.getByLabel("Quantity", { exact: true })).toHaveText("2"); // the save is still held back
  await expect(row).toContainText("₹980");
  hold = false;
  await expect(page.locator("header [data-cart]")).toHaveText("3");
  await row.getByRole("button", { name: /^Remove/ }).click();
  await expect(page.locator(".cart-row")).toHaveCount(1);
  await expect(page.locator("header [data-cart]")).toHaveText("1");
});

test("Back shows the page at once: no loader over it, and an open menu closes", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator('main a[href="/c/engine"]').click();
  await expect(page).toHaveURL(/\/c\/engine/);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("#menu")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/3123\/$/);
  await expect(page.locator("#menu")).toBeHidden();
  await page.waitForTimeout(1200); // the loader would join after 0.7 s
  await expect(page.locator(".nav-line[data-active]")).toHaveCount(0);
  await expect(page.getByRole("status", { name: "Loading" })).toHaveCount(0);
});

test("searching the number of the part you are on ends the wait, though the address stays the same", async ({ page }) => {
  await page.goto(FILTER, { waitUntil: "networkidle" });
  if (!(await page.getByRole("searchbox").filter({ visible: true }).count())) test.skip(true, "phones search from the search page");
  await page.getByRole("searchbox").filter({ visible: true }).fill("575139/F");
  await page.getByRole("button", { name: "Search", exact: true }).filter({ visible: true }).click();
  await page.waitForTimeout(3000);
  await expect(page).toHaveURL(new RegExp(FILTER));
  await expect(page.locator(".nav-line[data-active]")).toHaveCount(0, { timeout: 500 });
});

test("a cart change that cannot be saved goes back and says so", async ({ page, context }) => {
  await context.addCookies([{ name: "sod_cart", value: JSON.stringify([{ p: "575139/F", s: "t1", q: 1 }]), url: "http://localhost:3123" }]);
  await page.goto("/cart", { waitUntil: "networkidle" });
  await page.route("**/cart", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  const row = page.locator(".cart-row").first();
  await row.getByRole("button", { name: /^One more/ }).click();
  await expect(page.getByText("Couldn't save that. Try again.")).toBeVisible();
  await expect(row.getByLabel("Quantity", { exact: true })).toHaveText("1");
});

/** A one-finger drag, sent as real touch input. */
async function swipe(page: Page, from: [number, number], to: [number, number]) {
  const cdp = await page.context().newCDPSession(page);
  const at = (i: number) => [{ x: from[0] + ((to[0] - from[0]) * i) / 8, y: from[1] + ((to[1] - from[1]) * i) / 8 }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0) });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(i) });
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(120); // held still at the end, so distance decides and not speed
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

test("a finger pushes the menu and the bike sheet back out; a short push springs back", async ({ page, hasTouch, browserName }) => {
  test.skip(!hasTouch || browserName !== "chromium", "real touch input, which only Chromium can be sent");
  await page.goto("/categories", { waitUntil: "networkidle" });
  const menu = page.locator("#menu");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.waitForTimeout(400);
  await swipe(page, [250, 500], [210, 500]);
  await page.waitForTimeout(400);
  await expect(menu).toBeVisible();
  expect((await menu.boundingBox())!.x).toBe(0);
  await swipe(page, [260, 500], [60, 500]);
  await expect(menu).toBeHidden();

  const sheet = page.locator("#bike-sheet");
  await page.locator("header").getByRole("button", { name: "Select bike" }).click();
  await page.waitForTimeout(400);
  const top = (await sheet.boundingBox())!.y;
  await swipe(page, [120, top + 45], [120, top + 85]);
  await page.waitForTimeout(400);
  expect(Math.round((await sheet.boundingBox())!.y)).toBe(Math.round(top));
  await swipe(page, [120, top + 45], [120, top + 380]);
  await expect(sheet).toBeHidden();
});

test("the smallest phones do not scroll sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of ["/", "/categories", FILTER, "/cart", "/checkout"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(320);
  }
});
