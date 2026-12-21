"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { COOKIE, cartLines, deviceId, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { requireAdmin } from "@/lib/user";
import { bikeContext, configById, describeBike, parseSavedBike, safeNext, serialiseBike } from "@/server/bike";
import { addLine, setQty, type CartLine } from "@/server/cart";
import { checkOrderForm, linesFromCart, ORDER_STATUSES, orderNumber, orderWhatsAppUrl, whatsAppFormSchema, type OrderFieldErrors } from "@/server/orders";
import { partByNumber } from "@/server/catalog";
import { bestOffer } from "@/server/offers";
import { moveOrder, orderForCustomer, saveQuote } from "@/server/orders/store";

const options = { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 30 } as const;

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
  // chosen from a category page: stay there so the list narrows to this bike
  const back = safeNext(form.get("next"));
  if (back) redirect(back);
}

/** "Shop without a bike": remembered, so the site stops asking for one. parseSavedBike reads "none" as no bike. */
export async function removeBike() {
  (await cookies()).set(COOKIE.bike, "none", options);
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

export type CheckoutState = { errors: OrderFieldErrors; values: Record<string, string> };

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

/** No database: the order becomes a WhatsApp message to the shop (docs/decisions/006). The cart is kept, so backing out of WhatsApp loses nothing. */
export async function placeOrder(_previous: CheckoutState, form: FormData): Promise<CheckoutState> {
  const values = Object.fromEntries([...form.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const checked = checkOrderForm(values, whatsAppFormSchema);
  if (!checked.ok) return { errors: checked.errors, values };
  const shop = process.env.ORDER_WHATSAPP || s.footer.whatsapp;

  const saved = await savedBike();
  const lines = linesFromCart(await cartLines(), bikeContext(saved));
  if (!lines.length) redirect("/cart");
  const garage = describeBike(saved);
  const number = orderNumber(crypto.getRandomValues(new Uint8Array(6)), process.env.VERCEL_ENV === "production");
  redirect(orderWhatsAppUrl(shop, { number, form: checked.data, bike: garage ? [garage.label, garage.paint].filter(Boolean).join(" · ") : null, lines }));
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
