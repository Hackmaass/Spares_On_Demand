"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { configById, parseSavedBike, serialiseBike } from "@/server/bike";
import { addLine, priceCart, setQty, type CartLine } from "@/server/cart";
import { checkAddress, demoOrder, type FieldErrors } from "@/server/checkout";
import { COOKIE, cartLines } from "@/lib/session";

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

export type CheckoutState = { errors: FieldErrors; values: Record<string, string> };

export async function placeOrder(_previous: CheckoutState, form: FormData): Promise<CheckoutState> {
  const values = Object.fromEntries([...form.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  const checked = checkAddress(values);
  if (!checked.ok) return { errors: checked.errors, values };
  const cart = priceCart(await cartLines(), null);
  if (!cart.count) redirect("/cart");
  const order = demoOrder(cart, checked.payment, randomUUID());
  const jar = await cookies();
  jar.set(COOKIE.order, JSON.stringify(order), options);
  jar.delete(COOKIE.cart);
  redirect(`/checkout/success/${order.id}`);
}
