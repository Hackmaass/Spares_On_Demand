/** Drawings show everywhere (docs/decisions/003). NEXT_PUBLIC_DRAWINGS=off and a redeploy takes them down. */
export const DRAWINGS_ON = process.env.NEXT_PUBLIC_DRAWINGS !== "off";

/** No real prices yet (docs/decisions/005): the shop takes order requests. NEXT_PUBLIC_PRICES=on and a redeploy shows prices again. */
export const SHOW_PRICES = process.env.NEXT_PUBLIC_PRICES === "on";
