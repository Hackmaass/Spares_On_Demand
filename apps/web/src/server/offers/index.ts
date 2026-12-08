// MOCK offers: invented prices and TEST- sellers until real distributor data arrives.
// Everything that shows them also shows a "demo price" label. Money is integer paise, GST-inclusive.
import type { Part } from "../catalog";

export type Offer = { sellerId: string; sellerName: string; price: number; mrp: number; dispatchDays: number };

export const SELLERS = [
  { id: "t1", name: "TEST-Seller One" },
  { id: "t2", name: "TEST-Seller Two" },
] as const;

// placeholder numbers until commercial terms are agreed (CLAUDE.md "open decisions")
export const DELIVERY_FEE = 7900;
export const FREE_DELIVERY_ABOVE = 99900;

function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const BANDS: [RegExp, number, number][] = [
  [/FILTER COMP|ELEMENT AIR|FUEL FILTER|SPARK PLUG|BULB|FUSE/, 40, 900],
  [/\bPADS\b/, 700, 1800],
  [/ENGINE COMPLETE|CRANKCASE TOP/, 45000, 90000],
  [/SCREW|BOLT|WASHER|\bNUT\b|CLIP|DOWEL|CIRCLIP|\bPIN\b/, 15, 120],
  [/FUEL TANK, PAINTED|WHEEL ASSEMBLY|WHEEL, REAR ASSEMBLY|HARNESS/, 9000, 18000],
  [/ASSEMBLY|ASSY|\bKIT\b|CALIPER|MODULATOR|MUFFLER|SILENCER|SEAT/, 1200, 7000],
  [/GASKET|O[\s-]?RING|SEAL|GROMMET|DECAL|BOOT/, 60, 450],
];

function basePrice(part: Part): number {
  const name = part.catalogueName.toUpperCase();
  const [, lo, hi] = BANDS.find(([re]) => re.test(name)) ?? [null, 180, 2400];
  return (lo + (hash(part.partNo) % (hi - lo))) * 100;
}

export function offersFor(part: Part): Offer[] {
  const base = basePrice(part);
  const mrp = Math.ceil((base * 1.12) / 100) * 100;
  const seed = hash(part.partNo + "o");
  const offers: Offer[] = [{ sellerId: SELLERS[0].id, sellerName: SELLERS[0].name, price: base, mrp, dispatchDays: 1 + (seed % 3) }];
  if (seed % 3 === 0) {
    const price = Math.round((base * (0.94 + (seed % 11) / 100)) / 100) * 100;
    offers.push({ sellerId: SELLERS[1].id, sellerName: SELLERS[1].name, price: Math.min(price, mrp), mrp, dispatchDays: 1 + (seed % 4) });
  }
  return rankOffers(offers);
}

/** Buy box: cheapest, then fastest. shortcut: no seller rating or per-pincode ETA until those exist (docs/dev/05 §4). */
export const rankOffers = (offers: Offer[]) =>
  [...offers].sort((a, b) => a.price - b.price || a.dispatchDays - b.dispatchDays);

export const bestOffer = (part: Part) => offersFor(part)[0];
