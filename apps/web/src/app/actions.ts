"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { GT650, isColourId, serialiseBike } from "@/server/bike";
import { addLine, priceCart, setQty, type CartLine } from "@/server/cart";
import { checkAddress, demoOrder, type FieldErrors } from "@/server/checkout";
import { COOKIE, cartLines } from "@/lib/session";

const options = { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 30 } as const;

async function writeCart(cart: CartLine[]) {
  (await cookies()).set(COOKIE.cart, JSON.stringify(cart), options);
}

export async function saveBike(form: FormData) {
  const colour = form.get("colour");
  (await cookies()).set(COOKIE.bike, serialiseBike({ configId: GT650.id, colourId: isColourId(colour) ? colour : undefined }), options);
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
  return { status: "added", at: Date.now() };
}

export async function updateLine(form: FormData) {
  await writeCart(setQty(await cartLines(), String(form.get("part")), String(form.get("seller")), Number(form.get("qty"))));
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
