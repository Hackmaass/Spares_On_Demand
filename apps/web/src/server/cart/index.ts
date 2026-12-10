import { z } from "zod";
import { partByNumber, partFitment, type Part } from "../catalog";
import type { BikeContext, Fitment } from "../fitment";
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE, offersFor, type Offer } from "../offers";

export const MAX_QTY = 10;
export const MAX_LINES = 30; // keeps the cookie under the browser's 4 KB limit

const lineSchema = z.object({ p: z.string().max(40), s: z.string().max(4), q: z.number().int().min(1).max(MAX_QTY) });
export type CartLine = z.infer<typeof lineSchema>;

/** The cart cookie is user input: anything malformed or unknown is dropped. */
export function parseCart(raw: string | undefined): CartLine[] {
  if (!raw) return [];
  try {
    const list = z.array(z.unknown()).max(MAX_LINES).parse(JSON.parse(raw));
    return list.flatMap((item) => {
      const line = lineSchema.safeParse(item);
      return line.success && partByNumber(line.data.p) ? [line.data] : [];
    });
  } catch {
    return [];
  }
}

/** Adds to an existing line or appends one. Returns null when the cart is full. */
export function addLine(cart: CartLine[], partNo: string, sellerId: string, qty: number): CartLine[] | null {
  const part = partByNumber(partNo);
  if (!part || !offersFor(part).some((o) => o.sellerId === sellerId)) return cart;
  const q = Math.min(MAX_QTY, Math.max(1, Math.trunc(qty) || 1));
  const at = cart.findIndex((l) => l.p === partNo && l.s === sellerId);
  if (at >= 0) return cart.map((l, i) => (i === at ? { ...l, q: Math.min(MAX_QTY, l.q + q) } : l));
  return cart.length >= MAX_LINES ? null : [...cart, { p: partNo, s: sellerId, q }];
}

export function setQty(cart: CartLine[], partNo: string, sellerId: string, qty: number): CartLine[] {
  const q = Math.min(MAX_QTY, Math.trunc(qty) || 0);
  return cart.flatMap((l) => (l.p === partNo && l.s === sellerId ? (q < 1 ? [] : [{ ...l, q }]) : [l]));
}

/** How many of each part number are in the cart, whoever sells them. */
export const qtyByPart = (cart: CartLine[]) =>
  cart.reduce<Record<string, number>>((count, l) => ({ ...count, [l.p]: (count[l.p] ?? 0) + l.q }), {});

export type PricedLine = { part: Part; offer: Offer; qty: number; total: number; fitment: Fitment };
export type Shipment = { sellerName: string; sellerId: string; lines: PricedLine[]; subtotal: number; delivery: number };
export type PricedCart = { shipments: Shipment[]; count: number; subtotal: number; delivery: number; total: number; saved: number };

/** Prices and fitment are always recomputed here, never trusted from the client. One shipment per seller. */
export function priceCart(cart: CartLine[], bike: BikeContext | null): PricedCart {
  const bySeller = new Map<string, Shipment>();
  let saved = 0;
  for (const line of cart) {
    const part = partByNumber(line.p);
    const offer = part && offersFor(part).find((o) => o.sellerId === line.s);
    if (!part || !offer) continue;
    const shipment = bySeller.get(offer.sellerId) ?? { sellerId: offer.sellerId, sellerName: offer.sellerName, lines: [], subtotal: 0, delivery: 0 };
    const total = offer.price * line.q;
    shipment.lines.push({ part, offer, qty: line.q, total, fitment: partFitment(part, bike) });
    shipment.subtotal += total;
    saved += (offer.mrp - offer.price) * line.q;
    bySeller.set(offer.sellerId, shipment);
  }
  const shipments = [...bySeller.values()];
  for (const s of shipments) s.delivery = s.subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const subtotal = shipments.reduce((n, s) => n + s.subtotal, 0);
  const delivery = shipments.reduce((n, s) => n + s.delivery, 0);
  const count = shipments.reduce((n, s) => n + s.lines.reduce((m, l) => m + l.qty, 0), 0);
  return { shipments, count, subtotal, delivery, total: subtotal + delivery, saved };
}
