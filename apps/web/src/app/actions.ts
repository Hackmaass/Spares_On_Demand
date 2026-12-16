"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { signIn } from "@/auth";
import { COOKIE, cartLines, deviceId, savedBike } from "@/lib/session";
import { siteOrigin } from "@/lib/site";
import { requireAdmin } from "@/lib/user";
import { bikeContext, configById, describeBike, parseSavedBike, serialiseBike } from "@/server/bike";
import { addLine, setQty, type CartLine } from "@/server/cart";
import { newOrderAlert, sendEmail } from "@/server/notify";
import { checkOrderForm, linesFromCart, ORDER_STATUSES, type OrderFieldErrors } from "@/server/orders";
import { partByNumber } from "@/server/catalog";
import { bestOffer } from "@/server/offers";
import { createOrder, moveOrder, orderForCustomer, saveQuote } from "@/server/orders/store";

const options = { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 30 } as const;

async function keepDevice(id: string) {
  (await cookies()).set(COOKIE.device, id, { ...options, maxAge: 60 * 60 * 24 * 365 });
}

async function writeCart(cart: CartLine[]) {
  (await cookies()).set(COOKIE.cart, JSON.stringify(cart), options);
}

export async function saveBike(form: FormData) {
  const configId = String(form.get("configId") ?? "");
  if (!configById(configId)) return;
  // parsing what we are about to write drops a paint that this bike's book doesn't list
  const bike = parseSavedBike(`${configId}.${String(form.get("colour") ?? "")}`)!;
  (await cookies()).set(COOKIE.bike, serialiseBike(bike), options);
  if (form.get("go") === "bike") redirect(`/bike/${configId}`);
}

export async function removeBike() {
  (await cookies()).delete(COOKIE.bike);
}

export type AddState = { status: "idle" | "added" | "full" | "failed"; at: number };

/** Each `item` value is "partNo|sellerId"; several items add a basket at once. */
export async function addToCart(_previous: AddState, form: FormData): Promise<AddState> {
  let cart = await cartLines();
  const items = form.getAll("item").map(String);
  if (!items.length) return { status: "failed", at: Date.now() };
  for (const item of items) {
    const [partNo, sellerId] = item.split("|");
    const next = addLine(cart, partNo, sellerId, Number(form.get("qty") ?? form.get(`qty:${item}`) ?? 1));
    if (!next) return { status: "full", at: Date.now() };
    if (next === cart) return { status: "failed", at: Date.now() };
    cart = next;
  }
  await writeCart(cart);
  // the id exists before checkout, so two quick taps on "Send" (before the page's script loads) share one owner and the double-tap check works
  await keepDevice((await deviceId()) ?? crypto.randomUUID());
  if (form.get("buy") === "1") redirect("/checkout");
  return { status: "added", at: Date.now() };
}

export async function updateLine(form: FormData) {
  await writeCart(setQty(await cartLines(), String(form.get("part")), String(form.get("seller")), Number(form.get("qty"))));
}

/** Remembers the delivery pincode so the product page can answer without asking again. */
export async function setPincode(form: FormData) {
  const pin = String(form.get("pincode") ?? "").trim();
  const jar = await cookies();
  if (/^[1-9]\d{5}$/.test(pin)) jar.set(COOKIE.pin, pin, options);
  else jar.delete(COOKIE.pin);
}

export type CheckoutState = { errors: OrderFieldErrors; values: Record<string, string>; message?: "too-many-new" };

/** Owner sign-in only (see /staff). `next` is where to land after Google; only a path on this site is accepted. */
export async function signInWithGoogle(form: FormData) {
  const next = String(form.get("next") ?? "/");
  await signIn("google", { redirectTo: next.startsWith("/") && !next.startsWith("//") ? next : "/" });
}

/** Puts a past order's parts back in the cart (merging with what is there) and opens the cart. */
export async function reorder(form: FormData) {
  const device = await deviceId();
  const order = device && (await orderForCustomer(String(form.get("order") ?? ""), device));
  if (!order) return;
  let cart = await cartLines();
  for (const l of order.lines) {
    const part = partByNumber(l.partNo);
    const next = part && addLine(cart, l.partNo, bestOffer(part).sellerId, l.qty);
    if (next) cart = next;
  }
  await writeCart(cart);
  redirect("/cart");
}

export async function cancelOrder(form: FormData) {
  const device = await deviceId();
  const id = String(form.get("order") ?? "");
  if (device) await moveOrder(id, "cancelled", "customer", device);
  redirect(`/account/orders/${id}`);
}

export async function placeOrder(_previous: CheckoutState, form: FormData): Promise<CheckoutState> {
  const values = Object.fromEntries([...form.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const checked = checkOrderForm(values);
  if (!checked.ok) return { errors: checked.errors, values };

  const saved = await savedBike();
  const lines = linesFromCart(await cartLines(), bikeContext(saved));
  if (!lines.length) redirect("/cart");
  // a first-time customer gets a random id; it is the only thing tying later visits to this order
  const device = (await deviceId()) ?? crypto.randomUUID();
  const result = await createOrder({ owner: device, form: checked.data, bike: saved, lines });
  if (!result.ok) {
    if (result.reason === "empty") redirect("/cart");
    return { errors: {}, values, message: result.reason };
  }

  // after the response, so the customer is not kept waiting for email; a failed email never fails the order
  if (result.created) {
    const origin = await siteOrigin();
    const garage = describeBike(saved);
    const bikeText = garage ? [garage.label, garage.paint].filter(Boolean).join(" · ") : null;
    after(async () => {
      const alert = newOrderAlert({ number: result.number, bike: bikeText, lines, link: `${origin}/admin/orders/${result.id}` });
      await sendEmail({ to: (process.env.ORDER_ALERT_EMAILS ?? "").split(",").map((e) => e.trim()).filter(Boolean), ...alert });
    });
  }
  await keepDevice(device);
  (await cookies()).delete(COOKIE.cart);
  redirect(`/checkout/success/${result.id}`);
}

// Every admin action checks the admin login itself: a layout check does not protect a direct call to an action.
export async function setOrderStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get("order") ?? "");
  const to = ORDER_STATUSES.find((st) => st === form.get("to"));
  if (to) await moveOrder(id, to, "client");
  redirect(`/admin/orders/${id}`);
}

export type QuoteState = { status: "idle" | "saved" | "error" };

export async function saveOrderQuote(_previous: QuoteState, form: FormData): Promise<QuoteState> {
  await requireAdmin();
  const raw = String(form.get("quote") ?? "").trim();
  const saved = await saveQuote(String(form.get("order") ?? ""), raw === "" ? null : Number(raw), String(form.get("message") ?? ""));
  return { status: saved ? "saved" : "error" };
}
