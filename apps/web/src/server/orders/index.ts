// Order requests: no prices, no payment. The client quotes by hand (docs/superpowers/specs/2026-12-15-order-requests-design.md).
// Pure logic only; database access is in ./store.
import { z } from "zod";
import { MAX_QTY, type CartLine } from "../cart";
import { partByNumber, partFitment } from "../catalog";
import type { BikeContext, FitState } from "../fitment";

export const ORDER_STATUSES = ["new", "quoted", "confirmed", "dispatched", "done", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const MAX_NEW_ORDERS = 5;

/** The client may move an order anywhere until it is done or cancelled (a wrong tap on a phone must be fixable). A customer may only cancel a new request. */
export function canMove(from: OrderStatus, to: OrderStatus, actor: "customer" | "client"): boolean {
  if (from === to) return false;
  if (actor === "customer") return from === "new" && to === "cancelled";
  return from !== "done" && from !== "cancelled";
}

// no 0/O/1/I/L: the number is read out and typed from a phone
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** shortcut: byte % 31 is very slightly biased, which does not matter for a label that is checked for uniqueness on insert. */
export const orderNumber = (random: Uint8Array, production: boolean) =>
  `${production ? "" : "TEST-"}SOD-${[...random.slice(0, 6)].map((b) => ALPHABET[b % ALPHABET.length]).join("")}`;

/** Pasted numbers arrive as "+91 98765 43210", "098765-43210" and so on. */
export function normalisePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export const orderFormSchema = z.object({
  name: z.string().trim().min(2, "Enter the full name").max(60),
  phone: z.string().transform(normalisePhone).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number")),
  line1: z.string().trim().min(5, "Enter house number and street").max(120),
  city: z.string().trim().min(2, "Enter the city").max(40),
  state: z.string().trim().min(2, "Select the state").max(40),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit pincode"),
  note: z.string().trim().max(300, "Keep the note under 300 characters").default(""),
});
/** What the WhatsApp order asks for. No phone: the customer sends from their own WhatsApp, so the shop already sees the number. */
export const whatsAppFormSchema = orderFormSchema.omit({ phone: true });
export type OrderForm = z.infer<typeof orderFormSchema>;
export type OrderField = keyof OrderForm;
export type OrderFieldErrors = Partial<Record<OrderField, string>>;

export function checkOrderForm<S extends z.ZodType = typeof orderFormSchema>(input: Record<string, unknown>, schema: S = orderFormSchema as unknown as S) {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true as const, data: result.data };
  const errors: OrderFieldErrors = {};
  for (const issue of result.error.issues) errors[issue.path[0] as OrderField] ??= issue.message;
  return { ok: false as const, errors };
}

export type RequestLine = { partNo: string; name: string; qty: number; fit: FitState };

/** The sellers in the cookie are demo data; a request is just parts and quantities, so one part sold by two sellers becomes one line. */
export function linesFromCart(cart: CartLine[], bike: BikeContext | null): RequestLine[] {
  const byPart = new Map<string, RequestLine>();
  for (const l of cart) {
    const part = partByNumber(l.p);
    if (!part) continue;
    const seen = byPart.get(part.partNo);
    if (seen) seen.qty = Math.min(MAX_QTY, seen.qty + l.q);
    else byPart.set(part.partNo, { partNo: part.partNo, name: part.name, qty: Math.min(MAX_QTY, l.q), fit: partFitment(part, bike).state });
  }
  return [...byPart.values()];
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";
const MAX_URL = 1800; // WhatsApp and some browsers cut very long links

/** Opened on the customer's phone. Holds the order number, first name, bike and parts, never a phone number or address (rule 6). */
export function customerWhatsAppUrl(
  clientNumber: string,
  o: { number: string; name: string; bike: string | null; lines: RequestLine[]; link: string },
): string {
  const build = (shown: number) => {
    const more = o.lines.length - shown;
    const text = [
      "Hello! I sent an order request on Spares on Demand.",
      `Order: ${o.number}`,
      `Name: ${firstName(o.name)}`,
      ...(o.bike ? [`Bike: ${o.bike}`] : []),
      "Parts:",
      ...o.lines.slice(0, shown).map((l) => `${l.qty} × ${l.name.slice(0, 60)} (${l.partNo})`),
      ...(more > 0 ? [`and ${more} more`] : []),
      `Full order: ${o.link}`,
    ].join("\n");
    return `https://wa.me/${clientNumber}?text=${encodeURIComponent(text)}`;
  };
  let shown = Math.min(o.lines.length, 15);
  while (shown > 0 && build(shown).length > MAX_URL) shown--;
  return build(shown);
}

const NOTE_IN_MESSAGE = 200;

/**
 * The whole order as one WhatsApp message to the shop, no database involved. Sections with a bold heading (WhatsApp's *bold*),
 * one numbered block per part. The name and address are in the link on purpose (docs/decisions/006); the phone number never is.
 * When the link is too long, parts are dropped, never the name or address. A part that does not fit the saved bike is flagged,
 * because this message is now the only place the shop sees it.
 */
export function orderWhatsAppUrl(
  clientNumber: string,
  o: { number: string; form: Omit<OrderForm, "phone">; bike: string | null; lines: RequestLine[] },
): string {
  const { name, line1, city, state, pincode, note } = o.form;
  const flag = (f: RequestLine["fit"]) => (f === "NO" ? "   CHECK: does not fit my saved bike" : f === "CHECK" ? "   CHECK: fit to be confirmed" : null);
  const build = (shown: number) => {
    const part = (l: RequestLine, i: number) => [`${i + 1}. ${l.name.slice(0, 60)}`, `   Part no: ${l.partNo} | Qty: ${l.qty}`, flag(l.fit)].filter(Boolean).join("\n");
    const hidden = o.lines.length - shown;
    const text = [
      `*NEW ORDER REQUEST*\nOrder no: ${o.number}`,
      `*Customer*\nName: ${name}`,
      `*Delivery address*\n${line1}\n${city}, ${state} - ${pincode}`,
      ...(note ? [`*Note*\n${note.slice(0, NOTE_IN_MESSAGE)}`] : []),
      ...(o.bike ? [`*Bike*\n${o.bike}`] : []),
      `*Parts (${o.lines.length})*\n${[...o.lines.slice(0, shown).map(part), ...(hidden > 0 ? [`+ ${hidden} more parts in my cart, please ask me for them`] : [])].join("\n")}`,
      "Please reply with the price and when it can ship. Thank you.",
    ].join("\n\n");
    return `https://wa.me/${clientNumber}?text=${encodeURIComponent(text)}`;
  };
  let shown = o.lines.length;
  while (shown > 0 && build(shown).length > MAX_URL) shown--;
  return build(shown);
}

/** Opened on the client's phone: a greeting to the customer, ready to send. */
export function clientWhatsAppUrl(phone: string, name: string, orderNo: string): string {
  const to = phone.length === 10 ? `91${phone}` : phone;
  const text = `Hello ${firstName(name)}, this is Spares on Demand about your order ${orderNo}.`;
  return `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
}

/** Rupees typed by the client (paise allowed) to integer paise; null when it is not a sensible amount. */
export function toPaise(rupees: number): number | null {
  return Number.isFinite(rupees) && rupees > 0 && rupees <= 1_000_000 ? Math.round(rupees * 100) : null;
}
