import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const BIKE = "/bike/continental-gt-650-bs6";

/** No serious or critical accessibility violations, and nothing wider than the screen. */
async function sound(page: Page) {
  // scan from the top: a sticky header or bottom bar over a scrolled row is not a small target
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "horizontal overflow").toBeLessThanOrEqual(0);
}

test("pick tank, search a part number, buy it", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await page.getByRole("button", { name: "Ventura Blue", exact: true }).click();
  await expect(page.getByText("Ventura Blue saved to My Garage")).toBeVisible();
  await sound(page);

  await page.locator("#q-hero").fill("575139f");
  await page.getByRole("button", { name: "Find it" }).click();
  await expect(page).toHaveURL(/\/parts\/575139-f/);
  await expect(page.getByText("Fits your Ventura Blue GT 650")).toBeVisible();
  await sound(page);

  await page.getByRole("button", { name: "Add to cart", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added to cart" })).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await sound(page);

  await page.getByRole("link", { name: "Checkout" }).click();
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(page.getByText("Enter a 10-digit mobile number")).toBeVisible();
  await sound(page);

  await page.getByLabel("Full name").fill("Test Rider");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.getByLabel("Pincode").fill("411001");
  await page.getByLabel("City").fill("Pune");
  await page.getByLabel("House number and street").fill("1 Test Street");
  await page.getByLabel("State").fill("Maharashtra");
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(page).toHaveURL(/\/checkout\/success\/TEST-SOD-/);
  await expect(page.getByRole("heading", { name: "Order placed" })).toBeVisible();
  expect(page.url()).not.toContain("9876543210");
  await sound(page);
  expect(errors).toEqual([]);
});

test("another colour's tank warns and offers the right one", async ({ page }) => {
  await page.goto("/garage");
  await page.getByRole("button", { name: "Ice Queen", exact: true }).click();
  await expect(page.getByText("Continental GT 650 BS6, Ice Queen")).toBeVisible();
  await page.goto("/search?q=148719");
  await expect(page.getByText("Doesn't fit your bike")).toBeVisible();
  await expect(page.locator("#right")).toContainText("148721");
  await sound(page);
});

test("a colour part asks for the paint in place", async ({ page }) => {
  await page.goto("/search?q=148720");
  await expect(page.getByText("Check your tank paint")).toBeVisible();
  await page.getByRole("button", { name: "Ventura Blue", exact: true }).click();
  await expect(page.getByText("Fits your Ventura Blue GT 650")).toBeVisible();
});

test("find a part on a drawing and add it", async ({ page }) => {
  await page.goto(`${BIKE}/diagrams`);
  await sound(page);
  await page.getByRole("link", { name: /^Clutch/ }).first().click();
  await expect(page.getByRole("img", { name: /Exploded drawing/ })).toBeVisible();
  await page.getByRole("button", { name: "Key 14" }).first().click();
  await expect(page).toHaveURL(/h=14/);
  await expect(page.locator('[data-row="14"]')).toContainText("575587/A");
  await sound(page);
  await page.locator('[data-row="14"]').getByRole("button", { name: /Add to cart/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added to cart" })).toBeVisible();
});

test("a link to a key shows that part on arrival", async ({ page }) => {
  await page.goto(`${BIKE}/diagrams/clutch?h=14`);
  await expect(page.getByText("575587/A").filter({ visible: true }).first()).toBeInViewport();
});

test("the buy action and the tank picker are on the first screen", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Ventura Blue", exact: true })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Pause the animation" }).click();
  await expect(page.getByRole("button", { name: "Play the animation" })).toBeVisible();
  if (!isMobile) return;
  await page.goto("/parts/575139-f-filter-comp-engine-oil");
  await page.getByRole("button", { name: "One more" }).click();
  const add = page.getByRole("button", { name: "Add to cart", exact: true });
  await expect(add).toBeInViewport({ ratio: 1 });
  await add.click();
  await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByRole("link", { name: "Checkout" })).toBeInViewport({ ratio: 1 });
});

test("service basket, listings, empty and error states", async ({ page }) => {
  await page.goto(`${BIKE}/service-kit`);
  await sound(page);
  await page.getByRole("checkbox").first().uncheck();
  await page.getByRole("button", { name: "Add 5 items" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added to cart" })).toBeVisible();
  for (const path of ["/categories", "/c/engine?sort=low&page=2", "/search?q=zzzzqq", "/search", BIKE, "/parts/no-such-part"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await sound(page);
  }
  expect((await page.request.get("/api/drawings/..%2F..%2Fpackage.json")).status()).toBe(404);
});
