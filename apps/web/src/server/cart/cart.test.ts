import { describe, expect, it } from "vitest";
import { partByNumber } from "../catalog";
import { checkAddress, demoOrder, parseOrder } from "../checkout";
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE, offersFor, rankOffers } from "../offers";
import { addLine, MAX_QTY, parseCart, priceCart, qtyByPart, setQty } from ".";

const GT = "continental-gt-650-bs6";
const filter = partByNumber("575139/F")!;
const seller = offersFor(filter)[0].sellerId;

describe("offers", () => {
  it("ranks cheapest first, then fastest, and never above MRP", () => {
    const base = { sellerName: "x", mrp: 500 };
    expect(rankOffers([
      { ...base, sellerId: "a", price: 300, dispatchDays: 3 },
      { ...base, sellerId: "b", price: 300, dispatchDays: 1 },
      { ...base, sellerId: "c", price: 200, dispatchDays: 9 },
    ]).map((o) => o.sellerId)).toEqual(["c", "b", "a"]);
    for (const o of offersFor(filter)) {
      expect(o.price).toBeLessThanOrEqual(o.mrp);
      expect(Number.isInteger(o.price)).toBe(true);
    }
  });
});

describe("cart", () => {
  it("drops tampered or unknown cookie content", () => {
    expect(parseCart("not json")).toEqual([]);
    expect(parseCart('{"p":"575139/F"}')).toEqual([]);
    expect(parseCart(JSON.stringify([{ p: "NOPE", s: "t1", q: 1 }, { p: "575139/F", s: "t1", q: 999 }]))).toEqual([]);
  });
  it("merges, caps and removes lines", () => {
    let cart = addLine([], filter.partNo, seller, 8)!;
    cart = addLine(cart, filter.partNo, seller, 8)!;
    expect(cart).toEqual([{ p: filter.partNo, s: seller, q: MAX_QTY }]);
    expect(addLine(cart, filter.partNo, "nobody", 1)).toEqual(cart);
    expect(setQty(cart, filter.partNo, seller, 0)).toEqual([]);
  });
  it("counts one part across sellers", () => {
    expect(qtyByPart([{ p: filter.partNo, s: "t1", q: 2 }, { p: filter.partNo, s: "t2", q: 3 }])).toEqual({ [filter.partNo]: 5 });
    expect(qtyByPart([])).toEqual({});
  });
  it("totals in paise with delivery per seller, free above the threshold", () => {
    const one = priceCart([{ p: filter.partNo, s: seller, q: 1 }], { candidates: [GT] });
    const price = offersFor(filter)[0].price;
    expect(one.subtotal).toBe(price);
    expect(one.delivery).toBe(price >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE);
    expect(one.total).toBe(one.subtotal + one.delivery);
    expect(one.shipments[0].lines[0].fitment.state).toBe("FITS");
    const tank = partByNumber("148719")!;
    const big = priceCart([{ p: tank.partNo, s: offersFor(tank)[0].sellerId, q: 1 }], { candidates: [GT], colourId: "ice-queen" });
    expect(big.delivery).toBe(0);
    expect(big.shipments[0].lines[0].fitment.state).toBe("NO");
  });
});

describe("demo checkout", () => {
  const good = { name: "Test Rider", phone: "9876543210", line1: "1 Test Street", city: "Pune", state: "Maharashtra", pincode: "411001", payment: "upi" };
  it("validates the address and names each bad field", () => {
    expect(checkAddress(good).ok).toBe(true);
    const bad = checkAddress({ ...good, phone: "123", pincode: "0000" });
    expect(!bad.ok && Object.keys(bad.errors).sort()).toEqual(["phone", "pincode"]);
  });
  it("keeps no personal data in the order and rejects tampering", () => {
    const order = demoOrder(priceCart([{ p: filter.partNo, s: seller, q: 2 }], null), "upi", "ab-cd1234ef");
    expect(parseOrder(JSON.stringify(order))).toEqual(order);
    expect(JSON.stringify(order)).not.toMatch(/phone|pincode|name/i);
    expect(parseOrder('{"id":"<script>"}')).toBeNull();
  });
});
