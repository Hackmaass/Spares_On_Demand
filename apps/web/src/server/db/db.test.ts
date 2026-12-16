import { eq, sql } from "drizzle-orm";
import { beforeAll, expect, test } from "vitest";

process.env.DATABASE_URL = "pglite:";
const { getDb } = await import("./index");
const { orderLines, orders } = await import("./schema");

beforeAll(async () => {
  await getDb();
});

test("an order with lines can be saved and read back with its defaults", async () => {
  const db = await getDb();
  const [o] = await db.insert(orders).values({ number: "TEST-SOD-AAAAAA", userEmail: "a@x.com", userName: "A", phoneEnc: "p", addressEnc: "a" }).returning();
  await db.insert(orderLines).values({ orderId: o.id, partNo: "P1", partName: "Part", qty: 2, fit: "FITS" });
  expect(o.status).toBe("new");
  expect(o.quotePaise).toBeNull();
  expect(o.createdAt).toBeInstanceOf(Date);
  expect(await db.select().from(orderLines).where(eq(orderLines.orderId, o.id))).toHaveLength(1);
});

test("order numbers are unique", async () => {
  const db = await getDb();
  const row = { number: "TEST-SOD-BBBBBB", userEmail: "a@x.com", userName: "A", phoneEnc: "p", addressEnc: "a" };
  await db.insert(orders).values(row);
  await expect(db.insert(orders).values(row)).rejects.toThrow();
});

test("deleting an order deletes its lines", async () => {
  const db = await getDb();
  const [o] = await db.insert(orders).values({ number: "TEST-SOD-CCCCCC", userEmail: "a@x.com", userName: "A", phoneEnc: "p", addressEnc: "a" }).returning();
  await db.insert(orderLines).values({ orderId: o.id, partNo: "P1", partName: "Part", qty: 1, fit: "NOBIKE" });
  await db.delete(orders).where(eq(orders.id, o.id));
  expect(await db.select().from(orderLines).where(eq(orderLines.orderId, o.id))).toHaveLength(0);
});

test("row level security is on, so Supabase's public API cannot read the order tables", async () => {
  const db = await getDb();
  const rows = await db.execute(sql`select relname, relrowsecurity from pg_class where relname in ('orders', 'order_lines') order by relname`);
  const list = (Array.isArray(rows) ? rows : (rows as unknown as { rows: unknown[] }).rows) as { relname: string; relrowsecurity: boolean }[];
  expect(list).toEqual([{ relname: "order_lines", relrowsecurity: true }, { relname: "orders", relrowsecurity: true }]);
});
