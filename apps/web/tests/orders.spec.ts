import { expect, test, type Page } from "@playwright/test";
import { fillCart, FILTER_PART, newEmail, sendRequest, signIn } from "./helpers";

const fill = async (page: Page, over: Record<string, string> = {}) => {
  const v = { "Full name": "Test Rider", "Mobile number": "9876543210", Pincode: "411001", City: "Pune", "House number and street": "1 Test Street", State: "Maharashtra", ...over };
  for (const [label, value] of Object.entries(v)) await page.getByLabel(label).fill(value);
};
const send = (page: Page) => page.getByRole("button", { name: "Send order request" });

test("signed out, checkout asks for Google and keeps the cart", async ({ page, context }) => {
  await fillCart(context, [[FILTER_PART, 2]]);
  await page.goto("/checkout");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toHaveCount(0);
  await expect(page.getByText("575139/F")).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByText("575139/F").first()).toBeVisible();
});

test("an empty cart goes back to the cart", async ({ page }) => {
  await signIn(page, newEmail());
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/cart$/);
});

test("send a request: errors first, then the order, then WhatsApp with no personal data", async ({ page, context }) => {
  const email = newEmail("ravi");
  await signIn(page, email);
  await fillCart(context, [[FILTER_PART, 2]]);
  await page.goto("/checkout");
  await expect(page.getByLabel("Full name")).toHaveValue(/ravi/);

  await send(page).click();
  await expect(page.getByText("Enter a 10-digit mobile number")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toBeFocused();

  await fill(page, { "Mobile number": "+91 98765 43210" });
  await page.getByLabel("Note").fill("Need it before Sunday");
  await send(page).click();
  await expect(page).toHaveURL(/\/checkout\/success\/[0-9a-f-]{36}$/);
  expect(page.url()).not.toContain("9876543210");
  await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();
  await expect(page.getByText(/TEST-SOD-[2-9A-HJKMNP-Z]{6}/)).toBeVisible();

  const wa = page.getByRole("link", { name: "Send on WhatsApp" });
  const href = (await wa.getAttribute("href"))!;
  expect(href.startsWith("https://wa.me/919999900000?text=")).toBe(true);
  const text = new URL(href).searchParams.get("text")!;
  expect(text).toContain("575139/F");
  expect(text).not.toMatch(/9876543210|Test Street|411001/);

  // the cart is empty now, and the next order starts from the saved address
  await page.goto("/cart");
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
  await fillCart(context, [[FILTER_PART, 3]]);
  await page.goto("/checkout");
  await expect(page.getByLabel("Mobile number")).toHaveValue("9876543210");
  await expect(page.getByLabel("City")).toHaveValue("Pune");
});

test("a sixth open request is refused with a plain message", async ({ page, context }) => {
  await signIn(page, newEmail("many"));
  for (let qty = 1; qty <= 5; qty++) {
    await fillCart(context, [[FILTER_PART, qty]]);
    await page.goto("/checkout");
    if (qty === 1) await fill(page);
    await send(page).click();
    await expect(page).toHaveURL(/\/checkout\/success\//);
  }
  await fillCart(context, [[FILTER_PART, 6]]);
  await page.goto("/checkout");
  await send(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "5 open requests" })).toBeVisible();
  await expect(page).toHaveURL(/\/checkout$/);
});

test("My orders: list, detail, reorder, cancel, and another account sees nothing", async ({ page, context, browser }) => {
  await signIn(page, newEmail("mine"));
  const id = await sendRequest(page, context, 2);

  await page.goto("/account/orders");
  await expect(page.getByRole("heading", { name: "My orders" })).toBeVisible();
  await page.getByRole("link", { name: /TEST-SOD-/ }).click();
  await expect(page).toHaveURL(new RegExp(`/account/orders/${id}$`));
  await expect(page.getByText("2 × Filter comp, engine oil")).toBeVisible();
  await expect(page.getByText("Waiting for our reply")).toBeVisible();

  // someone else's account gets the ordinary 404
  const other = await browser.newPage({ baseURL: "http://localhost:3123" });
  await signIn(other, newEmail("other"));
  await other.goto(`/account/orders/${id}`);
  await expect(other.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await other.goto("/account/orders");
  await expect(other.getByText(/TEST-SOD-/)).toHaveCount(0);
  await other.close();

  await page.getByRole("button", { name: "Reorder" }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText("575139/F").first()).toBeVisible();

  await page.goto(`/account/orders/${id}`);
  await page.getByRole("button", { name: "Cancel request" }).click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);
});

test("My orders asks a signed-out visitor to sign in", async ({ page }) => {
  await page.goto("/account/orders");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
});
