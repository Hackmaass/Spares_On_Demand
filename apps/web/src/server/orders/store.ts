// Database access for order requests. `owner` is the customer's device id (a random cookie); the column is still called user_email from when customers signed in with Google. Thin on purpose: rules live in ./index. Phone and address are encrypted here and only here.
import { and, count, desc, eq, gte, inArray, sql, sum } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { describeBike, type SavedBike } from "../bike";
import { decrypt, encrypt } from "../crypto";
import { getDb } from "../db";
import { orderLines, orders } from "../db/schema";
import { canMove, MAX_NEW_ORDERS, orderNumber, toPaise, type OrderForm, type OrderStatus, type RequestLine } from "./index";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DOUBLE_TAP_WINDOW_MS = 30_000;
const NOTE_MAX = 500;

type Row = typeof orders.$inferSelect;
type Address = { line1: string; city: string; state: string; pincode: string };

export type OrderSummary = { id: string; number: string; status: OrderStatus; createdAt: Date; name: string; bike: string | null; count: number };
export type OrderView = OrderSummary & {
  owner: string;
  phone: string;
  address: Address;
  note: string;
  lines: RequestLine[];
  quotePaise: number | null;
  clientNote: string | null;
  updatedAt: Date;
};

const bikeText = (r: Row) => {
  if (!r.bikeConfigId) return null;
  const label = describeBike({ configId: r.bikeConfigId })?.label ?? r.bikeConfigId;
  return r.bikePaint ? `${label} · ${r.bikePaint}` : label;
};
const signature = (lines: { partNo: string; qty: number }[]) => lines.map((l) => `${l.partNo}:${l.qty}`).sort().join("|");

export type CreateResult =
  | { ok: true; id: string; number: string; created: boolean }
  | { ok: false; reason: "too-many-new" | "empty" };

/** Saves a request. The same account sending the same parts again within 30 seconds (a double tap) gets the first order back, with created: false. */
export async function createOrder(input: { owner: string; form: OrderForm; bike: SavedBike | null; lines: RequestLine[] }): Promise<CreateResult> {
  if (!input.lines.length) return { ok: false, reason: "empty" };
  const db = await getDb();
  const production = process.env.VERCEL_ENV === "production";
  return db.transaction(async (tx) => {
    // one request per account at a time, so two taps cannot both pass the checks below
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${input.owner}))`);

    const [recent] = await tx.select().from(orders)
      .where(and(eq(orders.userEmail, input.owner), gte(orders.createdAt, new Date(Date.now() - DOUBLE_TAP_WINDOW_MS))))
      .orderBy(desc(orders.createdAt)).limit(1);
    if (recent) {
      const had = await tx.select().from(orderLines).where(eq(orderLines.orderId, recent.id));
      if (signature(had) === signature(input.lines)) return { ok: true, id: recent.id, number: recent.number, created: false };
    }

    const [open] = await tx.select({ n: count() }).from(orders).where(and(eq(orders.userEmail, input.owner), eq(orders.status, "new")));
    if (open.n >= MAX_NEW_ORDERS) return { ok: false, reason: "too-many-new" };

    let number = orderNumber(randomBytes(6), production);
    while ((await tx.select({ id: orders.id }).from(orders).where(eq(orders.number, number))).length) number = orderNumber(randomBytes(6), production);

    const { name, phone, note, ...address } = input.form;
    const [order] = await tx.insert(orders).values({
      number,
      userEmail: input.owner,
      userName: name,
      phoneEnc: encrypt(phone),
      addressEnc: encrypt(JSON.stringify(address satisfies Address)),
      note,
      bikeConfigId: input.bike?.configId ?? null,
      bikePaint: describeBike(input.bike)?.paint ?? null,
    }).returning();
    await tx.insert(orderLines).values(input.lines.map((l) => ({ orderId: order.id, partNo: l.partNo, partName: l.name, qty: l.qty, fit: l.fit })));
    return { ok: true, id: order.id, number, created: true };
  });
}

async function summaries(rows: Row[]): Promise<OrderSummary[]> {
  if (!rows.length) return [];
  const db = await getDb();
  const totals = await db.select({ id: orderLines.orderId, qty: sum(orderLines.qty) }).from(orderLines)
    .where(inArray(orderLines.orderId, rows.map((r) => r.id))).groupBy(orderLines.orderId);
  const qty = new Map(totals.map((t) => [t.id, Number(t.qty)]));
  return rows.map((r) => ({ id: r.id, number: r.number, status: r.status as OrderStatus, createdAt: r.createdAt, name: r.userName, bike: bikeText(r), count: qty.get(r.id) ?? 0 }));
}

async function view(row: Row | undefined): Promise<OrderView | null> {
  if (!row) return null;
  const db = await getDb();
  const lines = await db.select().from(orderLines).where(eq(orderLines.orderId, row.id)).orderBy(orderLines.id);
  const [summary] = await summaries([row]);
  return {
    ...summary,
    owner: row.userEmail,
    phone: decrypt(row.phoneEnc),
    address: JSON.parse(decrypt(row.addressEnc)) as Address,
    note: row.note,
    lines: lines.map((l) => ({ partNo: l.partNo, name: l.partName, qty: l.qty, fit: l.fit as RequestLine["fit"] })),
    quotePaise: row.quotePaise,
    clientNote: row.clientNote,
    updatedAt: row.updatedAt,
  };
}

const find = async (id: string) => (UUID.test(id) ? (await (await getDb()).select().from(orders).where(eq(orders.id, id)))[0] : undefined);

export async function ordersFor(owner: string): Promise<OrderSummary[]> {
  return summaries(await (await getDb()).select().from(orders).where(eq(orders.userEmail, owner)).orderBy(desc(orders.createdAt)).limit(100));
}

/** null when the order does not exist or belongs to someone else (callers answer 404 either way). */
export async function orderForCustomer(id: string, owner: string): Promise<OrderView | null> {
  const row = await find(id);
  return row && row.userEmail === owner ? view(row) : null;
}

export const orderById = async (id: string) => view(await find(id));

export async function listOrders(status?: OrderStatus): Promise<OrderSummary[]> {
  const db = await getDb();
  const query = db.select().from(orders);
  return summaries(await (status ? query.where(eq(orders.status, status)) : query).orderBy(desc(orders.createdAt)).limit(200));
}

/** What the order form starts with on a repeat order. */
export async function lastAddress(owner: string): Promise<(Address & { name: string; phone: string }) | null> {
  const [row] = await (await getDb()).select().from(orders).where(eq(orders.userEmail, owner)).orderBy(desc(orders.createdAt)).limit(1);
  return row ? { name: row.userName, phone: decrypt(row.phoneEnc), ...(JSON.parse(decrypt(row.addressEnc)) as Address) } : null;
}

export async function moveOrder(id: string, to: OrderStatus, actor: "customer" | "client", owner?: string): Promise<boolean> {
  const row = await find(id);
  if (!row || (actor === "customer" && row.userEmail !== owner) || !canMove(row.status as OrderStatus, to, actor)) return false;
  // the status check in the update means two quick taps cannot both apply
  const done = await (await getDb()).update(orders).set({ status: to, updatedAt: new Date() })
    .where(and(eq(orders.id, id), eq(orders.status, row.status))).returning({ id: orders.id });
  return done.length === 1;
}

/** quoteRupees null clears the quote. Returns false for an id that is not an order or an amount that is not sensible. */
export async function saveQuote(id: string, quoteRupees: number | null, clientNote: string): Promise<boolean> {
  const paise = quoteRupees === null ? null : toPaise(quoteRupees);
  if (!UUID.test(id) || (quoteRupees !== null && paise === null)) return false;
  const done = await (await getDb()).update(orders).set({ quotePaise: paise, clientNote: clientNote.trim().slice(0, NOTE_MAX) || null, updatedAt: new Date() })
    .where(eq(orders.id, id)).returning({ id: orders.id });
  return done.length === 1;
}
