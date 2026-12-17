import { cookies } from "next/headers";
import { parseSavedBike } from "@/server/bike";
import { parseCart } from "@/server/cart";

export const COOKIE = { bike: "sod_bike", cart: "sod_cart", pin: "sod_pin", device: "sod_device" } as const;

export const savedBike = async () => parseSavedBike((await cookies()).get(COOKIE.bike)?.value);
/** Chosen on purpose: "shop without a bike" (a buyer filling orders for several bikes), as against never having picked one. */
export const noBikeChosen = async () => (await cookies()).get(COOKIE.bike)?.value === "none";
export const cartLines = async () => parseCart((await cookies()).get(COOKIE.cart)?.value);
/** Who this phone is. A random id, not a login: "My orders" lists what was sent from this browser. */
export const deviceId = async () => {
  const id = (await cookies()).get(COOKIE.device)?.value;
  return id && /^[0-9a-f-]{36}$/.test(id) ? id : null;
};
export const savedPincode = async () => {
  const pin = (await cookies()).get(COOKIE.pin)?.value;
  return pin && /^[1-9]\d{5}$/.test(pin) ? pin : null;
};
