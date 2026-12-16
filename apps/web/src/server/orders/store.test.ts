import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import type { OrderForm, RequestLine } from ".";

process.env.DATABASE_URL = "pglite:";
process.env.DATA_KEY = randomBytes(32).toString("base64");
const { getDb } = await import("../db");
const { orders } = await import("../db/schema");
const store = await import("./store");

const form: OrderForm = { name: "Ravi Kumar", phone: "9876543210", line1: "12 MG Road", city: "Pune", state: "Maharashtra", pincode: "411001", note: "" };
const line = (partNo: string, qty = 1): RequestLine => ({ partNo, name: `Part ${partNo}`, qty, fit: "FITS" });
const bike = { configId: "continental-gt-650-bs6" };
const place = (owner: string, lines: RequestLine[], f = form) => store.createOrder({ owner, form: f, bike, lines });

// the first test starts the in-process Postgres, which takes about 5 s when the whole suite runs in parallel
describe("createOrder", { timeout: 30_000 }, () => {
  it("saves the order, numbers it TEST- outside production, and encrypts phone and address", async () => {
    const r = await place("enc@x.com", [line("A1", 2), line("A2")]);
    expect(r).toMatchObject({ ok: true, created: true, number: expect.stringMatching(/^TEST-SOD-[2-9A-HJKMNP-Z]{6}$/) });
    if (!r.ok) return;
    const [row] = await (await getDb()).select().from(orders).where(eq(orders.id, r.id));
    expect(row.phoneEnc).not.toContain("9876543210");
    expect(row.addressEnc).not.toContain("MG Road");
    const view = (await store.orderForCustomer(r.id, "enc@x.com"))!;
    expect(view).toMatchObject({ status: "new", phone: "9876543210", address: { line1: "12 MG Road", pincode: "411001" }, quotePaise: null });
    expect(view.lines.map((l) => [l.partNo, l.qty])).toEqual([["A1", 2], ["A2", 1]]);
    expect(view.bike).toContain("650");
  });
  it("refuses an empty request", async () => {
    expect(await place("empty@x.com", [])).toEqual({ ok: false, reason: "empty" });
  });
  it("stops a sixth open request", async () => {
    for (let i = 1; i <= 5; i++) expect((await place("limit@x.com", [line("B1", i)])).ok).toBe(true);
    expect(await place("limit@x.com", [line("B1", 6)])).toEqual({ ok: false, reason: "too-many-new" });
  });
  it("turns a double tap into one order (sequential here: PGlite has one connection, so the advisory lock is not exercised)", async () => {
    const [a, b] = await Promise.all([place("dbl@x.com", [line("C1", 3)]), place("dbl@x.com", [line("C1", 3)])]);
    expect(a).toMatchObject({ ok: true });
    expect(b).toMatchObject({ ok: true });
    if (a.ok && b.ok) expect(a.id).toBe(b.id);
    expect([a, b].filter((r) => r.ok && r.created)).toHaveLength(1);
    expect(await store.ordersFor("dbl@x.com")).toHaveLength(1);
  });
});

describe("reading", () => {
  it("shows an order only to its owner, and treats a bad id as not found", async () => {
    const r = await place("own@x.com", [line("D1")]);
    if (!r.ok) throw new Error("setup");
    expect(await store.orderForCustomer(r.id, "other@x.com")).toBeNull();
    expect(await store.orderForCustomer("not-a-uuid", "own@x.com")).toBeNull();
    expect(await store.orderById("not-a-uuid")).toBeNull();
    expect((await store.orderById(r.id))?.owner).toBe("own@x.com");
  });
  it("remembers the last address and name for the next order", async () => {
    await place("addr@x.com", [line("E1")], { ...form, city: "Old" });
    await place("addr@x.com", [line("E2")], { ...form, city: "Newest", name: "Ravi K" });
    expect(await store.lastAddress("addr@x.com")).toMatchObject({ city: "Newest", name: "Ravi K", phone: "9876543210" });
    expect(await store.lastAddress("nobody@x.com")).toBeNull();
  });
  it("lists newest first and filters by status", async () => {
    const r = await place("list@x.com", [line("F1")]);
    if (!r.ok) throw new Error("setup");
    await store.moveOrder(r.id, "quoted", "client");
    const quoted = await store.listOrders("quoted");
    expect(quoted.some((o) => o.id === r.id)).toBe(true);
    expect(quoted.every((o) => o.status === "quoted")).toBe(true);
    const all = await store.listOrders();
    expect(all.map((o) => +o.createdAt)).toEqual([...all.map((o) => +o.createdAt)].sort((a, b) => b - a));
  });
});

describe("moving and quoting", () => {
  it("applies the status rules for each actor", async () => {
    const r = await place("mv@x.com", [line("G1")]);
    if (!r.ok) throw new Error("setup");
    expect(await store.moveOrder(r.id, "cancelled", "customer", "other@x.com")).toBe(false);
    expect(await store.moveOrder(r.id, "quoted", "client")).toBe(true);
    expect(await store.moveOrder(r.id, "cancelled", "customer", "mv@x.com")).toBe(false);
    expect(await store.moveOrder(r.id, "done", "client")).toBe(true);
    expect(await store.moveOrder(r.id, "new", "client")).toBe(false);
  });
  it("lets the owner cancel a new request", async () => {
    const r = await place("cx@x.com", [line("H1")]);
    if (!r.ok) throw new Error("setup");
    expect(await store.moveOrder(r.id, "cancelled", "customer", "cx@x.com")).toBe(true);
    expect((await store.orderForCustomer(r.id, "cx@x.com"))?.status).toBe("cancelled");
  });
  it("saves a quote in paise with a note the customer can read, and refuses nonsense", async () => {
    const r = await place("q@x.com", [line("I1")]);
    if (!r.ok) throw new Error("setup");
    expect(await store.saveQuote(r.id, 1250, "In stock, ships Monday")).toBe(true);
    expect(await store.orderForCustomer(r.id, "q@x.com")).toMatchObject({ quotePaise: 125000, clientNote: "In stock, ships Monday" });
    expect(await store.saveQuote(r.id, 0, "")).toBe(false);
    expect(await store.saveQuote("not-a-uuid", 10, "")).toBe(false);
    expect((await store.orderForCustomer(r.id, "q@x.com"))?.quotePaise).toBe(125000);
  });
});
