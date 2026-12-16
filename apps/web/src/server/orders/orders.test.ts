import { describe, expect, it } from "vitest";
import { MAX_QTY } from "../cart";
import { canMove, checkOrderForm, clientWhatsAppUrl, customerWhatsAppUrl, linesFromCart, normalisePhone, orderNumber, orderWhatsAppUrl, toPaise, whatsAppFormSchema, type RequestLine } from ".";

const bytes = new Uint8Array([0, 1, 2, 3, 4, 5]);
const valid = { name: "Ravi Kumar", phone: "9876543210", line1: "12 MG Road", city: "Pune", state: "Maharashtra", pincode: "411001" };

describe("status moves", () => {
  it("lets the client move freely until a final state", () => {
    expect(canMove("new", "quoted", "client")).toBe(true);
    expect(canMove("dispatched", "confirmed", "client")).toBe(true);
    expect(canMove("confirmed", "cancelled", "client")).toBe(true);
    expect(canMove("done", "new", "client")).toBe(false);
    expect(canMove("cancelled", "new", "client")).toBe(false);
    expect(canMove("new", "new", "client")).toBe(false);
  });
  it("lets the customer cancel only a new request", () => {
    expect(canMove("new", "cancelled", "customer")).toBe(true);
    expect(canMove("quoted", "cancelled", "customer")).toBe(false);
    expect(canMove("new", "quoted", "customer")).toBe(false);
  });
});

describe("order number", () => {
  it("is SOD- plus six unambiguous characters, and TEST- outside production", () => {
    expect(orderNumber(bytes, true)).toMatch(/^SOD-[2-9A-HJKMNP-Z]{6}$/);
    expect(orderNumber(bytes, false)).toMatch(/^TEST-SOD-[2-9A-HJKMNP-Z]{6}$/);
    expect(orderNumber(bytes, true)).toBe("SOD-234567");
  });
});

describe("phone and form", () => {
  it("normalises pasted numbers to ten digits", () => {
    for (const raw of ["+91 98765 43210", "098765-43210", "9876543210", " 91 9876543210 "]) expect(normalisePhone(raw)).toBe("9876543210");
  });
  it("accepts a good form and stores the normalised phone", () => {
    const r = checkOrderForm({ ...valid, phone: "+91 98765 43210", note: "  urgent " });
    expect(r).toMatchObject({ ok: true, data: { phone: "9876543210", note: "urgent" } });
  });
  it("rejects short or wrong numbers, with the error on the phone field", () => {
    const r = checkOrderForm({ ...valid, phone: "12345" });
    expect(r).toMatchObject({ ok: false, errors: { phone: expect.any(String) } });
  });
  it("rejects a bad pincode, a missing name and an overlong note", () => {
    const r = checkOrderForm({ ...valid, pincode: "0123", name: "", note: "x".repeat(301) });
    expect(r.ok === false && Object.keys(r.errors).sort()).toEqual(["name", "note", "pincode"]);
  });
});

describe("lines from the cart", () => {
  it("merges one part sold by two sellers and caps the quantity", () => {
    const lines = linesFromCart([{ p: "575139/F", s: "t1", q: 6 }, { p: "575139/F", s: "t2", q: 7 }], null);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ partNo: "575139/F", qty: MAX_QTY, fit: "NOBIKE" });
    expect(lines[0].name.length).toBeGreaterThan(0);
  });
  it("drops parts that are not in the catalogue", () => {
    expect(linesFromCart([{ p: "NOPE", s: "t1", q: 1 }], null)).toEqual([]);
  });
});

describe("WhatsApp links", () => {
  const many: RequestLine[] = Array.from({ length: 30 }, (_, i) => ({ partNo: `P${i}/X`, name: "हेडलाइट असेंबली ".repeat(6), qty: 2, fit: "FITS" }));
  const order = { number: "SOD-ABC234", name: "R&B #1 😀 Kumar", bike: "Meteor 350 · Stellar", lines: many, link: "https://x.test/account/orders/abc" };
  const text = (url: string) => new URL(url).searchParams.get("text")!;

  it("goes to the client's number and keeps odd characters intact", () => {
    const url = customerWhatsAppUrl("919876500000", order);
    expect(url.startsWith("https://wa.me/919876500000?text=")).toBe(true);
    expect(text(url)).toContain("R&B");
    expect(text(url)).toContain("SOD-ABC234");
  });
  it("stays short for a 30-line cart and points to the full order", () => {
    const url = customerWhatsAppUrl("919876500000", order);
    expect(url.length).toBeLessThanOrEqual(1800);
    expect(text(url)).toContain(order.link);
    expect(text(url)).toMatch(/and \d+ more/);
  });
  it("lists every line when there are few, and never holds a phone or address", () => {
    const url = customerWhatsAppUrl("919876500000", { ...order, lines: many.slice(0, 2).map((l) => ({ ...l, name: "Air filter" })) });
    expect(text(url)).toContain("2 × Air filter (P0/X)");
    expect(text(url)).not.toMatch(/and \d+ more/);
    expect(text(url)).not.toMatch(/\d{10}/);
  });
  it("greets the customer by name from the client's side", () => {
    const url = clientWhatsAppUrl("9876543210", "Ravi Kumar", "SOD-ABC234");
    expect(url.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    expect(text(url)).toContain("Ravi");
    expect(text(url)).toContain("SOD-ABC234");
  });
});

describe("the WhatsApp order", () => {
  const form = { name: "Ravi Kumar", line1: "12 MG Road, Kothrud", city: "Pune", state: "Maharashtra", pincode: "411038", note: "" };
  const part = (i: number, fit: RequestLine["fit"] = "FITS"): RequestLine => ({ partNo: `P${i}/X`, name: "हेडलाइट असेंबली ".repeat(4), qty: 2, fit });
  const text = (url: string) => new URL(url).searchParams.get("text")!;
  const url = (over: Partial<Parameters<typeof orderWhatsAppUrl>[1]> = {}) =>
    orderWhatsAppUrl("919876500000", { number: "SOD-ABC234", form, bike: "Meteor 350 · Stellar", lines: [part(1)], ...over });

  it("needs a name and address but no phone", () => {
    expect(checkOrderForm({ name: "Ravi Kumar", line1: "12 MG Road", city: "Pune", state: "Maharashtra", pincode: "411038" }, whatsAppFormSchema).ok).toBe(true);
    expect(checkOrderForm({ name: "R" }, whatsAppFormSchema)).toMatchObject({ ok: false, errors: { name: expect.any(String), pincode: expect.any(String) } });
  });
  it("goes to the shop's number, in sections: order, customer, address, bike, parts", () => {
    const u = url({ lines: [part(1), part(2)] });
    expect(u.startsWith("https://wa.me/919876500000?text=")).toBe(true);
    expect(text(u).split("\n\n")).toEqual([
      "*NEW ORDER REQUEST*\nOrder no: SOD-ABC234",
      "*Customer*\nName: Ravi Kumar",
      "*Delivery address*\n12 MG Road, Kothrud\nPune, Maharashtra - 411038",
      "*Bike*\nMeteor 350 · Stellar",
      expect.stringMatching(/^\*Parts \(2\)\*\n1\. .+\n {3}Part no: P1\/X \| Qty: 2\n2\. .+\n {3}Part no: P2\/X \| Qty: 2$/),
      "Please reply with the price and when it can ship. Thank you.",
    ]);
  });
  it("flags a part that does not fit the saved bike, and one to confirm", () => {
    const t = text(url({ lines: [part(1, "NO"), part(2, "CHECK"), part(3)].map((l) => ({ ...l, name: "Air filter" })) })); // short names: nothing is dropped
    expect(t).toMatch(/Part no: P1\/X \| Qty: 2\n {3}CHECK: does not fit my saved bike/);
    expect(t).toMatch(/Part no: P2\/X \| Qty: 2\n {3}CHECK: fit to be confirmed/);
    expect(t).toMatch(/Part no: P3\/X \| Qty: 2\n\nPlease/);
  });
  it("adds a Note section only when there is a note, and no Bike section without a saved bike", () => {
    expect(text(url({ form: { ...form, note: "Call before 6" } }))).toContain("*Note*\nCall before 6");
    expect(text(url({ bike: null }))).not.toContain("*Bike*");
    expect(text(url())).not.toContain("*Note*");
  });
  it("drops parts, never the name or address, when the cart is long", () => {
    const u = url({ lines: Array.from({ length: 30 }, (_, i) => part(i)) });
    expect(u.length).toBeLessThanOrEqual(1800);
    expect(text(u)).toContain("*Parts (30)*");
    expect(text(u)).toMatch(/\+ \d+ more parts/);
    expect(text(u)).toContain("Name: Ravi Kumar");
    expect(text(u)).toContain("411038");
  });
  it("never holds a phone number", () => {
    expect(text(url())).not.toMatch(/\d{10}/);
  });
});

describe("quote", () => {
  it("turns rupees into integer paise and refuses nonsense", () => {
    expect(toPaise(1250)).toBe(125000);
    expect(toPaise(99.5)).toBe(9950);
    expect(toPaise(0)).toBeNull();
    expect(toPaise(-5)).toBeNull();
    expect(toPaise(1_000_001)).toBeNull();
    expect(toPaise(Number.NaN)).toBeNull();
  });
});
