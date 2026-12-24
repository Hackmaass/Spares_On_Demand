import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ACCESSORIES, ACCESSORY_CATEGORY, accessoryById, accessoryLabel, BRANDS, fitText, listOf, priceRequestUrl, TYPES } from ".";
import { listAccessories, MAKES, readFilter, relatedAccessories } from "./list";

const text = (a: (typeof ACCESSORIES)[number]) => [a.name, a.kind, a.summary, a.fitNote, a.pictureNote, ...a.about, ...(a.points ?? []), ...(a.specs ?? []).flat(), ...(a.finishes ?? []), ...a.fits.map((f) => `${fitText(f)} ${f.note ?? ""}`)].filter(Boolean).join(" ");
const fits = (id: string) => accessoryById(id)?.fits.map((f) => [fitText(f), f.note].filter(Boolean).join(": "));
const count = (brand: string) => ACCESSORIES.filter((a) => a.brandId === brand).length;

describe("performance accessories", () => {
  it("has unique ids, and a known brand and type on every product", () => {
    expect(new Set(ACCESSORIES.map((a) => a.id)).size).toBe(ACCESSORIES.length);
    for (const a of ACCESSORIES) expect(BRANDS.some((b) => b.id === a.brandId) && TYPES.some((t) => t.id === a.typeId), a.id).toBe(true);
    expect(ACCESSORY_CATEGORY).toBe("performance-accessories");
  });
  it("lists what the catalogues give, for every make", () => {
    expect(Object.fromEntries(BRANDS.map((b) => [b.id, count(b.id)]))).toEqual({ crank1: 279, "red-rooster": 32, "rlz-carbon": 87, powertronic: 1, "pro-spec": 6, mototredz: 7 });
    for (const make of ["Royal Enfield", "KTM", "Triumph", "Honda", "Kawasaki", "Harley-Davidson"]) expect(MAKES).toContain(make);
  });
  it("gives every product a one-line description and a write-up of its own kind", () => {
    for (const a of ACCESSORIES) {
      expect(a.summary.length, a.id).toBeGreaterThan(20);
      expect(a.about.length, a.id).toBeGreaterThanOrEqual(2);
      expect(a.about.join(" ").length, a.id).toBeGreaterThan(150);
      expect(a.points?.length, a.id).toBeGreaterThanOrEqual(2);
      expect(text(a), a.id).not.toMatch(/undefined|NaN|\s\./);
    }
  });
  it("never carries a price: the shop quotes", () => {
    for (const a of ACCESSORIES) expect(text(a), a.id).not.toMatch(/₹|MRP|INR|\bRs\.? ?\d|\d\/-/); // case matters: "R 1200 RS 2015" is a bike
  });
  it("leaves out what the catalogues contradict themselves on", () => {
    expect(text(accessoryById("crank1-charger-f3500")!)).not.toMatch(/\b(100|120|125|200|250) ?V|stage/i);
    for (const a of ACCESSORIES.filter((x) => x.name === "Sodium-ion battery")) expect(text(a)).not.toMatch(/cycle|lifespan|°C/i);
  });
  it("keeps the fitment the catalogues state", () => {
    expect(fits("red-rooster-atlas")).toEqual(["Royal Enfield Classic 650"]);
    expect(fits("red-rooster-polaris")).toEqual(["Hero Xpulse 210"]);
    expect(fits("powertronic-ecu")).toHaveLength(136);
    expect(fits("powertronic-ecu")).toContain("Royal Enfield Interceptor 650 2018-2020, 2020-2022, 2023-2024");
    expect(fits("crank1-carbon-pads-cfb902")).toContain("Royal Enfield Interceptor 650 2018 onwards: Front");
    expect(fits("crank1-chain-525")).toContain("Royal Enfield Continental GT 650 2018 onwards: 100 links");
    expect(accessoryById("mototredz-fork-seal-cover")).toMatchObject({ universal: true, fitNote: expect.stringMatching(/Universal/) });
    expect(fits("pro-spec-easy-tags")).toEqual(["Royal Enfield Himalayan High (all versions)", "Royal Enfield Himalayan Low (Pre 2020)", "Royal Enfield Interceptor"]);
  });
  it("points every picture at a file that exists, and says so when a range shares one", () => {
    for (const a of ACCESSORIES.filter((x) => x.image)) {
      expect(existsSync(join(process.cwd(), "public", a.image!.src)), a.id).toBe(true);
      expect(a.image!.src, a.id).toMatch(new RegExp(`^/accessories/${a.pictureId ?? a.id}\\.(png|jpg)$`));
      expect(Math.min(a.image!.width, a.image!.height), a.id).toBeGreaterThan(80);
      if (a.pictureId && a.code !== "CRX12-BS") expect(a.pictureNote, a.id).toBeTruthy();
    }
    for (const t of TYPES) expect(accessoryById(t.cover)?.image, t.id).toBeDefined();
  });
  it("leaves a product without a picture only when its catalogue has none", () => {
    expect(ACCESSORIES.filter((a) => !a.image).map((a) => a.id)).toEqual(["pro-spec-easy-brake"]);
  });
  it("gives every product its own price request, so the shop can tell them apart", () => {
    const labels = ACCESSORIES.map(accessoryLabel);
    expect(labels.filter((l, i) => labels.indexOf(l) !== i)).toEqual([]);
    expect(accessoryLabel(accessoryById("crank1-carbon-pads-cfb902")!)).toBe("CRANK1 Carbon brake pads CFB902");
  });
  it("builds a WhatsApp price link that survives & and quotes", () => {
    const url = priceRequestUrl("919999900000", { ...ACCESSORIES[0], code: undefined, name: `Heat Shield (LH & RH) "Special"`, fits: [] });
    expect(url.startsWith("https://wa.me/919999900000?text=")).toBe(true);
    expect(url.split("text=")[1]).not.toMatch(/[&"]/);
    expect(decodeURIComponent(url.split("text=")[1])).toContain(`Heat Shield (LH & RH) "Special"`);
  });
  it("shortens a long list of names", () => {
    expect([listOf(["KTM"]), listOf(["KTM", "Honda"]), listOf(["A", "B", "C", "D", "E"])]).toEqual(["KTM", "KTM and Honda", "A, B, C and 2 more"]);
  });
});

describe("accessories for a bike", () => {
  const ids = (f: Parameters<typeof listAccessories>[0]) => listAccessories(f).flatMap((g) => g.items.map((i) => i.a.id));
  it("lists every product once when nothing is asked for", () => {
    expect(ids({}).sort()).toEqual(ACCESSORIES.map((a) => a.id).sort());
  });
  it("matches one bike, whichever way its name is written", () => {
    expect(ids({ make: "KTM", model: "Duke 390" })).toEqual(ids({ make: "KTM", model: "390 duke" }));
    expect(ids({ model: "zx10r" })).toContain("rlz-carbon-zx-10r-belly-pan");
    // the RLZ covers list the 250 and 390 Duke only
    expect(ids({ make: "KTM", model: "Duke 125" })).not.toContain("rlz-carbon-duke-clutch-cover-protector");
    expect(ids({ make: "Yamaha", model: "R1" })).not.toContain("rlz-carbon-r15-v4-front-fender");
  });
  it("shows only the bikes that matched, and universal products last", () => {
    const pads = listAccessories({ type: "brake-pads", make: "Royal Enfield", model: "Interceptor 650" })[0].items;
    expect(pads.map((i) => i.a.code)).toEqual(expect.arrayContaining(["CFB902", "CFB312", "CRM859", "CRM359"]));
    expect(pads.every((i) => i.matched.every((f) => f.model === "Interceptor 650"))).toBe(true);
    const covers = listAccessories({ type: "controls-mounts", make: "Royal Enfield" })[0].items;
    expect(covers.at(-1)!.a.id).toBe("pro-spec-easy-clutch");
  });
  it("ignores values it does not know", () => {
    expect(readFilter({ type: "x", make: ["KTM"], model: "  " })).toEqual({ type: undefined, make: undefined, model: undefined });
  });
  it("relates products by the bikes they share", () => {
    expect(relatedAccessories(accessoryById("crank1-carbon-pads-cfb904")!).map((a) => a.code)).toContain("CB904");
    expect(relatedAccessories(accessoryById("mototredz-fuel-cap-shield")!)).toEqual([]);
  });
});
