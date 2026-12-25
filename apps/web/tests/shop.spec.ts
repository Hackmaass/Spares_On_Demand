import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { FILTER_PART, fillCart, navReady, sound } from "./helpers";

const GT = "continental-gt-650-bs6";
const BIKE = `/bike/${GT}`;
const FILTER = "/parts/575139-f-filter-comp-engine-oil";

const saveBike = (context: BrowserContext, value: string) =>
  context.addCookies([{ name: "sod_bike", value, url: "http://localhost:3123" }]);

const added = (page: Page) => page.getByRole("status").filter({ hasText: "Added to cart" });

test("only the real MRP shows: never a demo price, seller, discount or delivery fee", async ({ page, context }) => {
  await saveBike(context, GT);
  const body = page.locator("body");
  const priced = /Demo price|TEST-Seller|% off|Delivery ₹/;
  for (const path of [FILTER, "/c/brakes", "/search?q=oil+filter", `${BIKE}/service-kit`, `${BIKE}/diagrams/clutch?h=14`]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(body, path).not.toContainText(priced);
    await expect(page.getByRole("link", { name: /Price: / })).toHaveCount(0);
  }
  await page.goto(FILTER);
  await page.getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(added(page)).toBeVisible();
  await page.goto("/cart");
  await expect(body).not.toContainText(priced);
  await expect(page.getByRole("link", { name: "Send order request" }).first()).toBeVisible();
  await expect(page.getByText("we confirm the price").first()).toBeVisible();
});

test("MRP shows for parts with an exact price list match, with a note that prices may vary; any other part still asks", async ({ page, context }) => {
  await saveBike(context, GT);
  // every page says prices may vary
  await page.goto("/");
  await expect(page.getByText("Prices may vary").first()).toBeVisible();

  // 575139/F is in the price list at Rs 490
  await page.goto(FILTER);
  const buy = page.getByRole("region", { name: "Request this part" });
  await expect(buy.getByText("₹490").first()).toBeVisible();
  await expect(buy).toContainText("MRP");
  await expect(buy).toContainText("Incl. of all taxes");
  await expect(buy).toContainText("Prices may vary");
  await expect(page.getByRole("button", { name: /^Add to cart/ }).first()).toBeVisible();
  await sound(page);

  // the same price on the list rows and in the cart, once per unit and times the quantity
  await page.goto("/search?q=oil+filter");
  const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: /^Filter comp, engine oil$/i }) }).first();
  await expect(row).toContainText("₹490");
  await sound(page);
  await page.goto(FILTER);
  await page.getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(added(page)).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByRole("main")).toContainText("₹490");
  await expect(page.getByRole("main")).toContainText("Prices may vary");
  await sound(page);

  // 586177/B: the list only has 586177/A, a different revision, so it gets no price
  await page.goto("/search?q=586177%2FB");
  await expect(page).toHaveURL(/\/parts\/586177-b-/);
  await expect(page.getByRole("region", { name: "Request this part" })).toContainText("No price yet");
  await expect(page.getByRole("main")).not.toContainText("₹");
  // instead, the shop is asked on WhatsApp, with the part already named
  await expect(page.getByRole("link", { name: "Ask price on WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/919999900000\?text=.*586177%2FB/);
  // 143431 (Spacer RH) is the number the list gives to a LH spacer: left out
  await page.goto("/search?q=143431");
  await expect(page.getByRole("main")).not.toContainText("₹");
});

test("pick a bike, search a part number, buy it", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await sound(page);
  const main = page.locator("main");
  await main.getByLabel("Model").selectOption({ label: "Continental GT 650" });
  await main.getByLabel("Tank paint").selectOption({ label: "Ventura Blue" });
  await main.getByRole("button", { name: "Search parts" }).click();
  await expect(page).toHaveURL(new RegExp(`${BIKE}$`));
  await sound(page);

  await page.goto("/search");
  const box = page.getByRole("searchbox").filter({ visible: true });
  await box.fill("575139f");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/parts\/575139-f/);
  await expect(page.getByText("Fits your Continental GT 650 · BS6")).toBeVisible();
  await sound(page);

  await page.getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(added(page)).toBeVisible();
  await page.goto("/cart");
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await sound(page);

  await page.getByRole("link", { name: "Send order request" }).click();
  await page.getByRole("button", { name: "Send order on WhatsApp" }).click();
  await expect(page.getByText("Enter the full name")).toBeVisible();
  await sound(page);

  await page.getByLabel("Full name").fill("Test Rider");
  await page.getByLabel("Pincode").fill("411001");
  await page.getByLabel("City").fill("Pune");
  await page.getByLabel("House number and street").fill("1 Test Street");
  await page.getByLabel("State").selectOption("Maharashtra");
  await page.route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>WhatsApp</title>" })); // no real WhatsApp in tests
  await page.getByRole("button", { name: "Send order on WhatsApp" }).click();
  await page.waitForURL(/^https:\/\/wa\.me\/919999900000\?text=/);
  const text = new URL(page.url()).searchParams.get("text")!;
  expect(text).toMatch(/Order no: TEST-SOD-/);
  expect(text).toContain("Name: Test Rider");
  expect(text).toContain("Pune, Maharashtra - 411001");
  expect(errors).toEqual([]);
});

test("a part for another paint warns, offers the right one and asks before adding", async ({ page, context }) => {
  await saveBike(context, `${GT}.ice-queen`);
  await page.goto("/search?q=148719");
  await expect(page.getByText("Doesn't fit your Continental GT 650 · BS6")).toBeVisible();
  await expect(page.locator("#versions")).toContainText("Ice queen", { ignoreCase: true });
  await sound(page);

  const add = page.getByRole("button", { name: /^Add to cart: / }).first();
  await add.click();
  await expect(added(page)).toHaveCount(0);
  await page.getByLabel("I am buying this for a different bike").first().check();
  await add.click();
  await expect(added(page)).toBeVisible();
});

test("a paint part asks for the paint in place", async ({ page, context }) => {
  await saveBike(context, GT);
  await page.goto("/search?q=148720");
  await expect(page.getByText("Fit depends on your tank paint")).toBeVisible();
  await sound(page);
  await page.locator("#part-paint").selectOption("ventura-blue");
  await page.locator("[data-fit]").getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("Fits your Continental GT 650 · BS6")).toBeVisible();
});

test("a part with versions never reads as a plain fit", async ({ page, context }) => {
  await saveBike(context, "meteor-350-fireball.fireball-black");
  await page.goto("/search?q=RAK00628%2FA");
  await expect(page.locator('[data-fit="CHECK"]')).toContainText("more than one version");
  await expect(page.getByLabel("I have checked this is the version on my bike").first()).toBeVisible();
  await sound(page);
});

test("find a part on a drawing and add it", async ({ page, context, isMobile }) => {
  await saveBike(context, GT);
  // groups are folded; the bike page's category tile opens the one you want
  await page.goto(`${BIKE}/diagrams?c=clutch-gearbox`);
  await sound(page);
  await page.getByRole("link", { name: /^Clutch/ }).first().click();
  await expect(page.getByRole("img", { name: /Exploded drawing/ })).toBeVisible();
  await page.getByRole("button", { name: "Key 14" }).first().click();
  await expect(page).toHaveURL(/h=14/);
  await expect(page.locator('[data-row="14"]')).toContainText("575587/A");
  // a mouse over another row marks its number on the drawing, and the choice stays put
  if (!isMobile) {
    const spot = page.getByRole("button", { name: "Key 13" }).first();
    await expect(spot).not.toHaveClass(/(^|\s)bg-accent\/20(\s|$)/);
    await page.locator('[data-row="13"]').hover();
    await expect(spot).toHaveClass(/(^|\s)bg-accent\/20(\s|$)/);
    await expect(spot).toHaveAttribute("aria-pressed", "false");
    await expect(page).toHaveURL(/h=14/);
  }
  await sound(page);
  await page.locator('[data-row="14"]').getByRole("button", { name: /Add to cart/ }).click();
  await expect(added(page)).toBeVisible();
  // the row says so without a reload
  await expect(page.locator('[data-row="14"]').getByRole("link", { name: /^\d+ in cart$/ })).toBeVisible();
  // and the part's own page leads back to the whole section, with this part chosen
  await page.locator('[data-row="14"]').getByRole("link").first().click();
  await page.getByRole("link", { name: "See all parts in Clutch" }).click();
  await expect(page).toHaveURL(/diagrams\/clutch\?h=14/);
  await expect(page.locator('[data-row="14"]').getByRole("button", { name: "Key 14" })).toHaveAttribute("aria-pressed", "true");
  await sound(page);
});

test("on a phone, an open sheet holds the page and checkout jumps to the first error", async ({ page, context, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await saveBike(context, GT);
  await page.goto("/search?q=oil+filter"); // category pages have no filter sheet: their one choice is in the bike bar
  await page.getByRole("button", { name: "Filters" }).click();
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  // a category opens as a list of places on the bike; pick one to see its parts
  await page.goto("/c/engine");
  await page.locator("main").getByRole("link", { name: /\d+ parts?$/ }).first().click();
  await page.locator("main").getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(added(page)).toBeVisible();
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Send order on WhatsApp" }).click();
  // nothing is pre-filled for a first order, so the first wrong field is the name
  await expect(page.getByLabel("Full name")).toBeFocused();
});

test("a link to a key shows that part on arrival", async ({ page }) => {
  await page.goto(`${BIKE}/diagrams/clutch?h=14`);
  await expect(page.getByText("575587/A").filter({ visible: true }).first()).toBeInViewport();
});

test("the main action of each phone screen is on the first screen", async ({ page, context, isMobile }) => {
  await page.goto("/");
  await expect(page.locator("main").getByLabel("Model")).toBeInViewport({ ratio: 1 });
  if (!isMobile) return;
  await saveBike(context, GT);
  await page.goto("/c/brakes");
  await page.goto(FILTER);
  const add = page.locator(".buybar").getByRole("button", { name: /^Add to cart/ });
  await expect(add).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "One more" }).click();
  await add.click();
  await expect(page.getByRole("link", { name: "Cart, 2 items" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Request now/ })).toBeVisible();
  // an uncertain fit gets no add button in the bar, only the way to the sentence to tick
  await page.goto("/search?q=148720");
  await expect(page.locator(".buybar").getByRole("button")).toHaveCount(0);
  await page.locator(".buybar").getByRole("link", { name: "Check before adding" }).click();
  await expect(page.getByLabel("I have checked this is the version on my bike").first()).toBeInViewport();
  await page.goto("/cart");
  await expect(page.getByRole("link", { name: "Send order request" })).toBeInViewport({ ratio: 1 });
});

test("on desktop the request actions are on the first screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop layout only");
  await page.goto(FILTER);
  await expect(page.getByRole("button", { name: /^Add to cart/ }).first()).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: /^Request now/ }).first()).toBeInViewport({ ratio: 1 });
  await sound(page);
});

test("the menu and the bike sheet open from any page", async ({ page }) => {
  await page.goto(FILTER);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("navigation", { name: "Menu" })).toBeVisible();
  await sound(page);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Check compatibility" }).click();
  await expect(page.locator("#bike-sheet").getByLabel("Model")).toBeVisible();
  await sound(page);
});

test("the bike sheet picks a make first and says when a make has no catalogue yet", async ({ page }) => {
  await page.goto(FILTER);
  await page.getByRole("button", { name: "Check compatibility" }).click();
  const sheet = page.locator("#bike-sheet");
  const make = sheet.getByLabel("Make");
  await expect(make).toHaveValue("royal-enfield");
  await expect(make.locator("option")).toHaveCount(12);

  await make.selectOption({ label: "Kawasaki" });
  await expect(sheet.getByText("Catalogue coming soon")).toBeVisible();
  // a keyboard or screen-reader user lands on the Make select and must hear why nothing follows it
  await expect(make).toHaveAccessibleDescription(/Catalogue coming soon/);
  await expect(sheet.getByLabel("Model")).toHaveCount(0);
  await expect(sheet.getByRole("button", { name: "Search parts" })).toHaveCount(0);
  await sound(page);

  await make.selectOption({ label: "Royal Enfield" });
  await sheet.getByLabel("Model").selectOption({ label: "Continental GT 650" });
  await expect(sheet.getByLabel("Variant")).not.toHaveValue("");
  await make.selectOption({ label: "Kawasaki" });
  await make.selectOption({ label: "Royal Enfield" });
  await expect(sheet.getByLabel("Model")).toHaveValue("");
  await expect(sheet.getByLabel("Variant")).toBeDisabled();
});

test("home opens with the bike picker in the red hero, then categories, then bikes grouped by make", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One stop shop for all your biking needs on demand");
  const main = page.locator("main");
  const [make, model, first] = [await main.getByLabel("Make").boundingBox(), await main.getByLabel("Model").boundingBox(), await main.locator('a[href^="/c/"]').first().boundingBox()];
  expect(make!.y).toBeLessThan(model!.y);
  expect(model!.y).toBeLessThan(first!.y);
  await expect(main.getByRole("button", { name: "Search parts" })).toBeVisible();
  await expect(main.getByRole("button", { name: /Find parts for your bike/ })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 3, name: "Royal Enfield" })).toBeVisible();
  await expect(page.getByText(/^Coming soon: Kawasaki, Bajaj/)).toBeVisible();
  await sound(page);
});

test("a category page shows which bike it is narrowed to, and offers all bikes", async ({ page, context }) => {
  await saveBike(context, GT);
  await page.goto("/c/engine");
  const bar = page.locator("main").getByText("Parts for Continental GT 650 · BS6");
  await expect(bar).toBeVisible();
  await page.locator("main").getByRole("button", { name: "Change" }).click();
  await expect(page.locator("#bike-sheet").getByLabel("Model")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("main").getByRole("link", { name: "All bikes" }).first().click();
  await expect(page).toHaveURL(/all=1/);
  await expect(page.locator("main").getByText("Parts for all bikes")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Fits my bike only" }).first()).toBeVisible();
  await expect(page).toHaveTitle(/.+/); // after a client navigation the title can lag the content, and axe would flag document-title
  await sound(page);
});

test("choosing a bike on a category page keeps you there, narrowed to that bike, with the sheet closed", async ({ page }) => {
  await page.goto("/c/engine");
  await page.locator("main").getByRole("button", { name: "Select bike" }).click();
  const sheet = page.locator("#bike-sheet");
  await sheet.getByLabel("Model").selectOption({ label: "Continental GT 650" });
  await sheet.getByLabel("Variant").selectOption({ label: "BS6" });
  await sheet.getByRole("button", { name: "Search parts" }).click();
  // the category heading with the bike, not just the URL: the URL already matches before the redirect lands
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Engine: Continental GT 650/);
  await expect(page).toHaveURL(/\/c\/engine$/);
  await expect(sheet).toBeHidden();
});

test("every control in the home picker is a 48 px target, for a long make name and for a make with bikes", async ({ page }) => {
  await page.goto("/");
  const sheet = page.locator("main form").first();
  for (const make of ["Harley-Davidson", "Royal Enfield"]) {
    await sheet.getByLabel("Make").selectOption({ label: make });
    if (make === "Royal Enfield") await sheet.getByLabel("Model").selectOption({ label: "Classic 350" });
    const heights = await sheet.locator("select:visible, button:visible, a:visible").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(heights.length, make).toBeGreaterThanOrEqual(make === "Royal Enfield" ? 3 : 1); // a coming-soon make shows just the Make select
    expect(Math.min(...heights), make).toBeGreaterThanOrEqual(48);
    await sound(page);
  }
});

test("saving the bike that is already saved still closes the sheet", async ({ page, context }) => {
  await saveBike(context, GT);
  await page.goto("/c/engine");
  await page.locator("main").getByRole("button", { name: "Change" }).click();
  const sheet = page.locator("#bike-sheet");
  await expect(sheet.getByLabel("Variant")).toHaveValue(GT);
  await sheet.getByRole("button", { name: "Search parts" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Engine: Continental GT 650/);
  await expect(sheet).toBeHidden();
});

test("performance accessories: product types, then the products for one bike", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main").getByRole("link", { name: /Performance accessories/ })).toBeVisible();

  await page.goto("/c/performance-accessories");
  const main = page.locator("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Performance accessories");
  for (const type of ["Brake pads", "Batteries and charger", "Exhausts", "Carbon fibre parts", "Oil filters"]) await expect(main.getByRole("link", { name: new RegExp(`^${type}`) })).toBeVisible();
  await sound(page);

  // any make, any way of writing the model; the address holds the choice, and the site doesn't reload (that would play the logo intro)
  await navReady(page);
  await page.evaluate(() => { (window as unknown as { kept: boolean }).kept = true; });
  await main.getByLabel("Make").selectOption("KTM");
  await main.getByLabel("Model").fill("duke 390");
  await main.getByRole("button", { name: "Show accessories" }).click();
  await expect(page).toHaveURL(/make=KTM&model=duke\+390$/);
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Accessories for KTM duke 390");
  await expect(page.getByRole("heading", { level: 2, name: "Brake pads" })).toBeVisible();
  const galactic = page.locator("li").filter({ has: page.getByRole("link", { name: "Galactic", exact: true }) }).first();
  await expect(galactic).toContainText("390 Duke");
  await expect(main).not.toContainText(/₹|MRP|INR/);

  const links = main.getByRole("link", { name: /Ask for price/ });
  const bad = await links.evaluateAll((els) => els.filter((e) => !/^https:\/\/wa\.me\/\d+\?text=/.test((e as HTMLAnchorElement).href) || e.getBoundingClientRect().height < 48).length);
  expect(bad, "price links that are not wa.me or not 48 px tall").toBe(0);
  // each picture really decodes: a wrong path or a failing optimiser would show here
  const pictures = main.locator('li img:not([src*="sod-logo"])');
  expect(await pictures.count()).toBeGreaterThan(12);
  for (const img of await pictures.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
  await sound(page);

  // a bike no catalogue names: say so and offer to ask, never an empty page
  await page.goto("/c/performance-accessories?make=KTM&model=zzz&type=brake-pads");
  await expect(main.getByText("No catalogue lists anything for “KTM zzz” here.")).toBeVisible();
  await expect(main.getByRole("link", { name: "Ask us on WhatsApp" })).toBeVisible();
  await sound(page);

  // a long type is paged
  await page.goto("/c/performance-accessories?type=brake-pads");
  await expect(main.getByText("Page 1 of 3")).toBeVisible();
  await main.getByRole("link", { name: "Next" }).click();
  await expect(main.getByText("Page 2 of 3")).toBeVisible();
});

test("an accessory page: picture, write-up, specs, the bikes by make, and a price request", async ({ page }) => {
  await page.goto("/c/performance-accessories?type=brake-pads&make=Royal+Enfield&model=Interceptor+650");
  const card = page.locator("main li").filter({ hasText: "CFB902" });
  await expect(card).toContainText("Royal Enfield Interceptor 650 2018 onwards. Front");
  await card.getByRole("link", { name: "Carbon brake pads", exact: true }).click();
  await expect(page).toHaveURL(/\/accessories\/crank1-carbon-pads-cfb902$/);
  const main = page.locator("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Carbon brake pads");
  await expect(main.getByText("CFB902", { exact: true }).last()).toBeVisible();
  for (const title of ["About this product", "Bikes it is listed for", "More for the same bikes"]) await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible();
  await expect(main.getByText("Interceptor 650")).toBeHidden();
  await main.locator("summary", { hasText: "Royal Enfield" }).click();
  await expect(main.getByText("Interceptor 650")).toBeVisible();
  await expect(main.getByRole("link", { name: "Ask for price", exact: true }).locator("visible=true")).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=.*CFB902/);
  await sound(page);

  await page.goto("/accessories/crank1-battery-cb10s");
  await expect(main.getByText("150 × 86 × 94 mm")).toBeVisible();
  await sound(page);
  // the one product its catalogue has no picture of shows the logo, not a blank
  await page.goto("/accessories/pro-spec-easy-brake");
  await expect(main.locator('figure img[src*="sod-logo"]')).toHaveCount(1);
  expect((await page.goto("/accessories/nothing-here"))?.status()).toBe(404);
});

test("search finds performance accessories, with the brand on each card and the same Ask for price link", async ({ page }) => {
  // only accessories match: a brand-new product name no parts book has
  await page.goto("/search?q=Atlas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Results for “Atlas”");
  const section = page.getByRole("region", { name: "Performance accessories" });
  await expect(section.getByRole("heading", { level: 3, name: "Atlas", exact: true })).toBeVisible();
  await expect(section.getByText("Red Rooster Performance").first()).toBeVisible();
  await expect(section.getByRole("link", { name: /Ask for price: Red Rooster Performance Atlas \(Royal Enfield Classic 650\)/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=/);
  await sound(page);

  // a bike in the search: each card names it, with front or rear, instead of a list of makes
  await page.goto("/search?q=duke+390+brake+pads");
  await expect(section.locator("li").filter({ hasText: "CFB606" })).toContainText("KTM 390 Duke 2014 onwards. Front");

  // an accessory's own part number finds it
  await page.goto("/search?q=cfb902");
  await expect(section.getByRole("link", { name: /Ask for price/ })).toHaveCount(1);

  // the category's own name lists everything: the first products, and the way to the rest
  await page.goto("/search?q=performance+accessories");
  await expect(page.getByRole("region", { name: "Performance accessories" }).getByRole("link", { name: /Ask for price/ })).toHaveCount(24);
  await expect(page.getByRole("link", { name: "Browse all accessories" })).toHaveAttribute("href", "/c/performance-accessories");

  // parts and accessories can both match: the parts stay first and a link jumps to the accessories
  await page.goto("/search?q=exhaust");
  await expect(page.getByRole("link", { name: /performance accessories match/i })).toBeVisible();
  await expect(page.getByRole("region", { name: "Performance accessories" })).toBeVisible();

  // nothing matches: still the empty message, not an empty accessories section
  await page.goto("/search?q=zzzzqq");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No parts found for “zzzzqq”");
  await expect(page.getByRole("region", { name: "Performance accessories" })).toHaveCount(0);
});

test("with a bike saved, home shows that bike in the hero instead of asking for it again", async ({ page, context }) => {
  await saveBike(context, GT);
  await page.goto("/");
  const main = page.locator("main");
  await expect(main.getByLabel("Model")).toHaveCount(0);
  await expect(main.getByRole("link", { name: "Shop parts" })).toHaveAttribute("href", BIKE);
  await sound(page);
  await main.getByRole("button", { name: "Change bike" }).click();
  await expect(page.locator("#bike-sheet").getByLabel("Model")).toBeVisible();
});

test("a category with one place on this bike opens it, and a tap anywhere on a row opens the part", async ({ page, context }) => {
  await saveBike(context, GT);
  await page.goto("/c/brakes");
  await expect(page.getByRole("heading", { level: 2, name: "ABS" })).toBeVisible();
  const row = page.locator("main .tap-row").first();
  // the row's own button still adds, without opening the part
  await row.getByRole("button", { name: /^Add to cart/ }).click();
  await expect(added(page)).toBeVisible();
  await expect(page).toHaveURL(/\/c\/brakes$/);
  const box = (await row.boundingBox())!;
  await row.click({ position: { x: 20, y: box.height - 5 } });
  await expect(page).toHaveURL(/\/parts\//);
});

test("a search with no match offers to ask on WhatsApp, with the words already typed", async ({ page }) => {
  await page.goto("/search?q=zzzzqq");
  await expect(page.getByRole("link", { name: "Ask us on WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=.*zzzzqq$/);
});

test("the footer links to the About page", async ({ page }) => {
  await page.goto("/");
  const link = page.locator("footer").getByRole("link", { name: "About us" });
  await expect(link).toBeVisible();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await link.click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await sound(page);
});

for (const [slug, name] of [["privacy", "Privacy policy"], ["terms", "Terms and conditions"]]) {
  test(`the footer links to the ${name} page`, async ({ page }) => {
    await page.goto("/");
    const link = page.locator("footer").getByRole("link", { name });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/policies/${slug}$`));
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
    await sound(page);
  });
}

for (const [slug, section, text, heading] of [
  ["terms", "returns", "restocking fee of 70% of the invoice value", /Cancellations, returns and refunds/],
  ["privacy", "cookies", "two small cookies", /Cookies and searches/],
] as const) {
  test(`the ${slug} page: every contents link has its section, and the business details show`, async ({ page }) => {
    await page.goto(`/policies/${slug}`);
    const targets = await page.locator("main nav a[href^='#']").evaluateAll((links) => links.map((a) => !!document.querySelector(a.getAttribute("href")!)));
    expect(targets.length).toBeGreaterThan(0);
    expect(targets).not.toContain(false);
    await expect(page.locator(`#${section}`)).toContainText(text);
    await expect(page.getByRole("region", { name: "Business details" })).toContainText("GSTIN");
    await page.goto(`/policies/${slug}#${section}`);
    await expect(page.getByRole("heading", { name: heading })).toBeInViewport();
  });
}

test("the privacy policy is true: shopping sets only the two cookies it names, and no page calls another website", async ({ page, context }) => {
  const outside = new Set<string>();
  page.on("request", (r) => { const { hostname, protocol } = new URL(r.url()); if (protocol.startsWith("http") && hostname !== "localhost") outside.add(hostname); });
  await page.goto(FILTER);
  await page.getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(added(page)).toBeVisible();
  for (const path of ["/", "/cart", "/checkout", "/policies/privacy"]) await page.goto(path);
  await page.locator("#bike-sheet").evaluate((el: HTMLElement) => el.showPopover());
  await page.getByRole("button", { name: "Shop without a bike" }).click();
  await expect.poll(async () => (await context.cookies()).map((c) => c.name).filter((name) => name !== "sod_boot").sort()).toEqual(["sod_bike", "sod_cart"]); // sod_boot is this suite's own: it skips the intro
  expect([...outside]).toEqual([]);
});

test("checkout names the wrong-part fee and links the terms before the order is sent", async ({ page, context }) => {
  await fillCart(context, [[FILTER_PART, 1]]);
  await page.goto("/checkout");
  await expect(page.getByText("70% restocking fee")).toBeVisible();
  const link = page.locator("form").getByRole("link", { name: /Terms and conditions/ });
  await expect(link).toHaveAttribute("href", "/policies/terms");
  await expect(link).toHaveAttribute("target", "_blank"); // the filled-in form must survive
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await sound(page);
});

test("search engines: the sitemap index lists every file, a type's list is its own page, and a shared link has a picture", async ({ request }) => {
  const files = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
  expect(files).toEqual(["pages", "bikes", "diagrams", "accessories", "parts"].map((name) => `/sitemap/${name}.xml`));
  for (const file of files) expect(await (await request.get(file)).text(), file).toContain("<loc>https://");
  const head = async (path: string) => (await (await request.get(path)).text()).split("</head>")[0];
  expect(await head("/c/performance-accessories?type=brake-pads")).toMatch(/rel="canonical" href="[^"]*\?type=brake-pads"/);
  expect(await head("/c/performance-accessories?type=brake-pads&page=2")).toMatch(/rel="canonical" href="[^"]*\?type=brake-pads&amp;page=2"/);
  expect(await head("/c/engine?g=x&page=2")).toMatch(/rel="canonical" href="[^"]*\/c\/engine"/);
  expect(await head("/")).toMatch(/property="og:image" content="[^"]*opengraph-image/);
});

test("an unknown policy address is a 404", async ({ page }) => {
  expect((await page.goto("/policies/constructor"))!.status()).toBe(404);
});

test("service kit, listings, every book, empty and error states", async ({ page, context }) => {
  await saveBike(context, GT);
  await page.goto(`${BIKE}/service-kit`);
  await sound(page);
  await page.getByRole("checkbox").first().uncheck();
  await page.getByRole("button", { name: "Add 5 items" }).click();
  await expect(added(page)).toBeVisible();
  const paths = [
    "/categories", "/c/engine?sort=low&page=2", "/search?q=oil+filter", "/search?q=zzzzqq", "/search", "/garage", BIKE,
    "/bike/classic-500-bs3", "/bike/himalayan-bs6/diagrams", "/bike/meteor-350-stellar", "/parts/no-such-part",
  ];
  for (const path of paths) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await sound(page);
  }
  const drawing = await page.request.get(`/api/drawings/${GT}/clutch-1.png`);
  expect(drawing.headers()["cache-control"]).toContain("public");
  expect(drawing.headers()["x-content-type-options"]).toBe("nosniff");
  expect((await page.request.get(`/api/drawings/${GT}/..%2F..%2F..%2Fpackage.json`)).status()).toBe(404);
  expect((await page.request.get("/api/drawings/..%2F../package.json")).status()).toBe(404);
});

test("a drawing opens full screen like a photo: double-tap zooms, a ring chooses, Esc and Back close", async ({ page, context, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await saveBike(context, GT);
  await page.goto(`${BIKE}/diagrams/clutch`);
  const scale = () => page.evaluate(() => Number(/scale\(([\d.]+)\)/.exec((document.querySelector("dialog .origin-top-left") as HTMLElement).style.transform)?.[1]));
  await page.getByRole("button", { name: "Open the drawing full screen" }).tap();
  const viewer = page.locator("dialog");
  await expect(viewer).toBeVisible();
  expect(await scale()).toBe(1); // opens on the whole drawing, not a cropped corner
  await page.touchscreen.tap(180, 300);
  await page.touchscreen.tap(180, 300);
  await expect.poll(scale).toBeGreaterThan(2);
  await page.touchscreen.tap(180, 300);
  await page.touchscreen.tap(180, 300);
  await expect.poll(scale).toBe(1);
  await viewer.getByRole("button", { name: "Key 2", exact: true }).tap();
  await expect(page).toHaveURL(/h=2/);
  await expect(viewer.getByRole("button", { name: /^Add to cart/ }).first()).toBeVisible(); // the chosen part and its one action
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  // Back closes it too, and stays on the page
  await page.getByRole("button", { name: "Open the drawing full screen" }).tap();
  await expect(viewer).toBeVisible();
  await page.goBack();
  await expect(viewer).toHaveCount(0);
  await expect(page).toHaveURL(/diagrams\/clutch/);
});

test("shopping without a bike is a choice: the site stops asking, and a list can add straight away", async ({ page }) => {
  await page.goto("/c/brakes");
  await page.getByRole("button", { name: "Select bike" }).first().click();
  await page.getByRole("button", { name: "Shop without a bike" }).click();
  await expect(page.locator("header").getByText("Any bike")).toBeVisible();
  await page.goto("/c/brakes");
  await expect(page.getByText("Shopping without a bike.")).toBeVisible();
  await page.locator("main").getByRole("link", { name: /\d+ parts?$/ }).first().click();
  await page.locator("main").getByRole("button", { name: /^Add to cart/ }).first().click();
  await expect(added(page)).toBeVisible();
});
