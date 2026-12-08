// DEMO checkout: nothing is charged and no order reaches a seller. The address is validated and then
// discarded, so no personal data is stored (DPDP). Razorpay + order state machine replace this (docs/dev/05 §5-7).
import { z } from "zod";
import type { PricedCart } from "../cart";

export const PAYMENT_METHODS = ["upi", "card", "cod"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const addressSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(60),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  line1: z.string().trim().min(5, "Enter house number and street").max(120),
  city: z.string().trim().min(2, "Enter the city").max(40),
  state: z.string().trim().min(2, "Enter the state").max(40),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit pincode"),
  payment: z.enum(PAYMENT_METHODS, "Choose how to pay"),
});
export type AddressField = keyof z.infer<typeof addressSchema>;
export type FieldErrors = Partial<Record<AddressField, string>>;

export function checkAddress(input: Record<string, unknown>) {
  const result = addressSchema.safeParse(input);
  if (result.success) return { ok: true as const, payment: result.data.payment };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) errors[issue.path[0] as AddressField] ??= issue.message;
  return { ok: false as const, errors };
}

const orderSchema = z.object({
  id: z.string().regex(/^TEST-SOD-[A-Z0-9]{8}$/),
  items: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  payment: z.enum(PAYMENT_METHODS),
  shipments: z.array(z.object({ seller: z.string(), items: z.number().int(), days: z.number().int() })),
});
export type DemoOrder = z.infer<typeof orderSchema>;

export function demoOrder(cart: PricedCart, payment: DemoOrder["payment"], random: string): DemoOrder {
  return {
    id: `TEST-SOD-${random.replace(/[^A-Za-z0-9]/g, "").slice(0, 8).toUpperCase().padEnd(8, "0")}`,
    items: cart.count,
    total: cart.total,
    payment,
    shipments: cart.shipments.map((s) => ({
      seller: s.sellerName,
      items: s.lines.reduce((n, l) => n + l.qty, 0),
      days: Math.max(...s.lines.map((l) => l.offer.dispatchDays)),
    })),
  };
}

export function parseOrder(raw: string | undefined): DemoOrder | null {
  if (!raw) return null;
  try {
    return orderSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}
