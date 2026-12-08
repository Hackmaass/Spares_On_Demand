import { cookies } from "next/headers";
import { parseSavedBike } from "@/server/bike";
import { parseCart } from "@/server/cart";
import { parseOrder } from "@/server/checkout";

export const COOKIE = { bike: "sod_bike", cart: "sod_cart", order: "sod_order" } as const;

export const savedBike = async () => parseSavedBike((await cookies()).get(COOKIE.bike)?.value);
export const cartLines = async () => parseCart((await cookies()).get(COOKIE.cart)?.value);
export const lastOrder = async () => parseOrder((await cookies()).get(COOKIE.order)?.value);
