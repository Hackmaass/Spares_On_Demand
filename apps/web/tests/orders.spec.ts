import { expect, test, type Page } from "@playwright/test";
import { fillCart, FILTER_PART, GT, sendRequest, signIn, sound } from "./helpers";

// Saved orders (My orders, the client's inbox) are switched off while there is no database: docs/decisions/006. Those tests are skipped, not deleted.
const fill = async (page: Page, over: Record<string, string> = {}) => {
  const v = { "Full name": "Test Rider", Pincode: "411001", City: "Pune", "House number and street": "1 Test Street", State: "Maharashtra", ...over };
  for (const [label, value] of Object.entries(v)) {
    if (label === "State") await page.getByLabel(label).selectOption(value); // a picker, not a text box
    else await page.getByLabel(label).fill(value);
  }
};
const send = (page: Page) => page.getByRole("button", { name: "Send order on WhatsApp" });

test("checkout needs no sign-in: one details card, parts alongside", async ({ page, context }) => {
  await fillCart(context, [[FILTER_PART, 2]]);
  await page.goto("/checkout");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Delivery details" })).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue("");
  await expect(page.getByText("575139/F")).toBeVisible();
  await sound(page);
});

test("an empty cart goes back to the cart", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/\/cart$/);
});

test("send an order: errors first, then WhatsApp with the name, address and parts, and no phone", async ({ page, context }) => {
  await fillCart(context, [[FILTER_PART, 2]]);
  await page.goto("/checkout");
  await send(page).click();
  await expect(page.getByText("Enter the full name")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused(); // the first wrong field, top to bottom
  await expect(page.getByLabel("Mobile number")).toHaveCount(0);
  await sound(page);

  await fill(page);
  await page.getByLabel("Note").fill("Need it before Sunday");
  await page.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" })); // no real WhatsApp in tests
  await send(page).click();
  await page.waitForURL(/^https:\/\/wa\.me\/919999900000\?text=/);
  const text = new URL(page.url()).searchParams.get("text")!;
  expect(text).toMatch(/Order no: TEST-SOD-[2-9A-HJKMNP-Z]{6}/);
  expect(text).toContain("*Customer*\nName: Test Rider");
  expect(text).toContain("*Delivery address*\n1 Test Street\nPune, Maharashtra - 411001");
  expect(text).toContain("*Note*\nNeed it before Sunday");
  expect(text).toContain("1. Filter comp, engine oil\n   Part no: 575139/F | Qty: 2");

  // the cart is kept, so backing out of WhatsApp loses nothing
  await page.unroute("https://wa.me/**");
  await page.goto("/cart");
  await expect(page.getByText("575139/F").first()).toBeVisible();
});

test("sending an order plays the logo screen until WhatsApp opens, and not when the form has errors", async ({ page, context }) => {
  await fillCart(context, [[FILTER_PART, 1]]);
  await page.goto("/checkout");
  await send(page).click();
  await expect(page.getByText("Enter the full name")).toBeVisible();
  await expect(page.locator("[data-sending]")).toHaveCount(0);

  await fill(page);
  // hold the form's own request, not the WhatsApp page: while a navigation is pending the browser answers no checks, so the screen could not be inspected
  await page.route("**/checkout", async (route) => { if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 2500)); await route.continue(); });
  await page.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" }));
  await send(page).click();
  const sending = page.locator("[data-sending]");
  await expect(sending).toBeVisible();
  await expect(sending.getByRole("status")).toContainText("Opening WhatsApp");
  await expect(sending.locator("svg[aria-hidden='true'] .asm-part")).toHaveCount(6);
  // it fades up to solid, with the text in the page's ink colour (white on white would be a blank screen)
  await expect(sending).toHaveCSS("opacity", "1");
  await expect(sending.getByRole("status").locator("p")).toHaveCSS("color", "rgb(11, 11, 11)");
  // and it covers the whole screen: nothing of the page shows at the edges
  const box = await sending.boundingBox();
  expect(box!.height).toBe(page.viewportSize()!.height);
  expect(box!.width).toBe(page.viewportSize()!.width);
  await page.waitForURL(/^https:\/\/wa\.me\//);
});

test.skip("a sixth open request is refused with a plain message", async ({ page, context }) => {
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

test.skip("My orders: list, detail, reorder, cancel, and another phone sees nothing", async ({ page, context, browser }) => {
  const id = await sendRequest(page, context, 2);

  await page.goto("/account/orders");
  await expect(page.getByRole("heading", { name: "My orders" })).toBeVisible();
  await page.getByRole("link", { name: /TEST-SOD-/ }).click();
  await expect(page).toHaveURL(new RegExp(`/account/orders/${id}$`));
  await expect(page.getByText("2 × Filter comp, engine oil")).toBeVisible();
  await expect(page.getByText("Waiting for our reply")).toBeVisible();
  await sound(page);

  // another phone (no device cookie) gets the ordinary 404
  const other = await browser.newPage({ baseURL: "http://localhost:3123" });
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

test("My orders on a phone that sent nothing is empty, with no sign-in", async ({ page }) => {
  await page.goto("/account/orders");
  await expect(page.getByText("Orders you send from this phone appear here.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
});

test("the owner's sign-in page is at /staff", async ({ page }) => {
  await page.goto("/staff");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await sound(page);
});

const CLIENT = "client@e2e.test";
const BASE = { baseURL: "http://localhost:3123" };

test.skip("the client's inbox: contact buttons, fit warning, status and quote reach the customer", async ({ page, context, browser }) => {
  // a customer whose saved bike is a GT 650 in Ice Queen asks for a tank that is listed for another paint
  await context.addCookies([{ name: "sod_bike", value: `${GT}.ice-queen`, url: "http://localhost:3123" }]);
  const id = await sendRequest(page, context, [["148719", 1]]);

  const admin = await (await browser.newContext(BASE)).newPage(); // axe needs a page from newContext
  await signIn(admin, CLIENT);
  await admin.goto("/admin/orders");
  await expect(admin.getByRole("heading", { name: "Orders" })).toBeVisible();
  await expect(admin.getByRole("link", { name: /TEST-SOD-/ }).first()).toBeVisible();
  await sound(admin);
  await admin.goto(`/admin/orders/${id}`);

  await expect(admin.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:9876543210");
  expect(await admin.getByRole("link", { name: "WhatsApp customer" }).getAttribute("href")).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
  await expect(admin.getByText("1 Test Street", { exact: false })).toBeVisible();
  await expect(admin.getByText("Doesn't fit", { exact: false }).first()).toBeVisible();
  await sound(admin);

  await admin.getByRole("button", { name: "Quote sent" }).click();
  await expect(admin.getByText("Quote sent", { exact: true }).first()).toBeVisible();
  await admin.getByLabel("Quote in rupees").fill("1250.50");
  await admin.getByLabel("Message to the customer").fill("In stock, ships Monday");
  await admin.getByRole("button", { name: "Save quote" }).click();
  await expect(admin.getByText("Saved")).toBeVisible();
  await admin.getByLabel("Quote in rupees").fill("0");
  await admin.getByRole("button", { name: "Save quote" }).click();
  await expect(admin.locator("#main").getByRole("alert")).toContainText("amount");

  await page.goto(`/account/orders/${id}`);
  await expect(page.getByText("Quote sent", { exact: true })).toBeVisible();
  await expect(page.getByText("₹1,250.50")).toBeVisible();
  await expect(page.getByText("In stock, ships Monday")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel request" })).toHaveCount(0);

  // a customer cannot open the inbox, and nor can a signed-out visitor
  await page.goto("/admin/orders");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.goto(`/admin/orders/${id}`);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  const visitor = await browser.newPage(BASE);
  await visitor.goto("/admin/orders");
  await expect(visitor.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await visitor.close();
  await admin.close();
});

test.skip("the inbox filters by status and shows new orders first", async ({ page, context, browser }) => {
  const first = await sendRequest(page, context, 1);
  const second = await sendRequest(page, context, 2);
  const admin = await (await browser.newContext(BASE)).newPage(); // axe needs a page from newContext
  await signIn(admin, CLIENT);
  await admin.goto(`/admin/orders/${first}`);
  await admin.getByRole("button", { name: "Done" }).click();
  await admin.goto("/admin/orders");
  await expect(admin.getByRole("heading", { name: "Orders" })).toBeVisible();
  const hrefs = await admin.locator("main a[href^='/admin/orders/']").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  expect(hrefs.indexOf(`/admin/orders/${second}`)).toBeLessThan(hrefs.indexOf(`/admin/orders/${first}`));
  await admin.goto("/admin/orders?status=done");
  await expect(admin.locator(`a[href="/admin/orders/${first}"]`)).toBeVisible();
  await expect(admin.locator(`a[href="/admin/orders/${second}"]`)).toHaveCount(0);
  await admin.close();
});

test("the inbox can be added to a phone's home screen", async ({ page }) => {
  const res = await page.request.get("/admin/manifest.webmanifest");
  expect(res.ok()).toBe(true);
  const manifest = await res.json();
  expect(manifest).toMatchObject({ start_url: "/admin/orders", scope: "/admin/", display: "standalone" });
  const icon = await page.request.get(manifest.icons[0].src);
  expect(icon.ok()).toBe(true);
  expect(icon.headers()["content-type"]).toContain("image/png");
});

// Next skips a layout the client says it already has, so a check that lives only in the layout can be bypassed
// by a hand-made request. Each admin page must check for itself.
test.skip("the inbox cannot be read with a forged client-side navigation request", async ({ page, context, browser }) => {
  const id = await sendRequest(page, context, 1);
  const visitor = await browser.newContext(BASE);
  // the router state a browser sends when it already shows /admin: the server then renders only the page below it
  const state = (...segments: (string | [string, string, string, null])[]) =>
    encodeURIComponent(JSON.stringify(["", { children: segments.reduceRight<unknown>((child, seg) => [seg, { children: child }], ["__PAGE__", {}]) }]));
  const ask = (path: string, tree: string) => visitor.request.get(path, { headers: { RSC: "1", "Next-Router-State-Tree": tree } });
  // asking for the detail while "on" the list, and for the list while "on" a detail
  const onList = state("admin", "orders");
  const onDetail = state("admin", "orders", ["id", id, "d", null]);
  const detail = await ask(`/admin/orders/${id}`, onList);
  const list = await ask("/admin/orders", onDetail);
  for (const res of [detail, list]) {
    const body = await res.text();
    expect(body).not.toContain("9876543210");
    expect(body).not.toContain("1 Test Street");
    expect(body).not.toMatch(/TEST-SOD-[2-9A-HJKMNP-Z]{6}/);
  }
  // the guard in the test itself: a signed-in client does get data from the same forged request, so the assertions above can fail
  const client = await browser.newContext(BASE);
  const cp = await client.newPage();
  await signIn(cp, CLIENT);
  const real = await client.request.get(`/admin/orders/${id}`, { headers: { RSC: "1", "Next-Router-State-Tree": onList } });
  const realBody = await real.text();
  expect(realBody).toContain("9876543210");
  await visitor.close();
  await client.close();
});
