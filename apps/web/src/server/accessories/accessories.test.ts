import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ACCESSORIES, ACCESSORY_CATEGORY, BRANDS, accessoryLabel, priceRequestUrl } from ".";

const text = (a: (typeof ACCESSORIES)[number]) => [a.name, a.kind, a.details, ...(a.finishes ?? []), ...a.fits].filter(Boolean).join(" ");

describe("performance accessories", () => {
  it("has unique ids and a known brand on every product", () => {
    expect(new Set(ACCESSORIES.map((a) => a.id)).size).toBe(ACCESSORIES.length);
    expect(ACCESSORIES.every((a) => BRANDS.some((b) => b.id === a.brandId))).toBe(true);
  });
  it("lists what the five catalogues give for Royal Enfield and universal products", () => {
    const count = (id: string) => ACCESSORIES.filter((a) => a.brandId === id).length;
    expect([count("pro-spec"), count("mototredz"), count("red-rooster"), count("rlz-carbon"), count("powertronic")]).toEqual([6, 7, 20, 16, 1]);
    expect(ACCESSORY_CATEGORY).toBe("performance-accessories");
  });
  it("never carries a price: the shop quotes", () => {
    for (const a of ACCESSORIES) expect(text(a), a.id).not.toMatch(/₹|MRP|INR|\bRs\b/i);
  });
  it("keeps the fitment the catalogues state", () => {
    expect(ACCESSORIES.find((a) => a.id === "red-rooster-atlas")?.fits).toEqual(["Classic 650"]);
    expect(ACCESSORIES.find((a) => a.id === "powertronic-ecu")?.fits).toHaveLength(26);
    expect(ACCESSORIES.find((a) => a.id === "mototredz-fork-seal-cover")?.fits.join(" ")).toMatch(/Universal/);
  });
  it("points every picture at a file that exists, and says whether it is a cut-out or a photo", () => {
    const withPicture = ACCESSORIES.filter((a) => a.image);
    expect(withPicture).toHaveLength(49);
    for (const a of withPicture) {
      expect(a.image!.src, a.id).toBe(`/accessories/${a.id}.${a.image!.kind === "photo" ? "jpg" : "png"}`);
      expect(existsSync(join(process.cwd(), "public", a.image!.src)), a.id).toBe(true);
      expect(a.image!.width, a.id).toBeGreaterThan(100);
      expect(a.image!.height, a.id).toBeGreaterThan(100);
    }
    expect(withPicture.filter((a) => a.image!.kind === "photo")).toHaveLength(15);
  });
  it("leaves a product without a picture only when its catalogue has none", () => {
    expect(ACCESSORIES.filter((a) => !a.image).map((a) => a.id)).toEqual(["pro-spec-easy-brake"]);
    expect(ACCESSORIES.find((a) => a.id === "red-rooster-atlas")?.image?.kind).toBe("cutout");
    expect(ACCESSORIES.find((a) => a.id === "rlz-carbon-himalayan-rear-fender")?.image?.kind).toBe("photo");
  });
  it("gives every product its own price request, so the shop can tell them apart", () => {
    const urls = ACCESSORIES.map((a) => priceRequestUrl("919999900000", a));
    const dup = urls.filter((u, i) => urls.indexOf(u) !== i);
    expect(dup).toEqual([]);
    expect(new Set(ACCESSORIES.map((a) => accessoryLabel(a))).size).toBe(ACCESSORIES.length);
  });
  it("lists Easy Tags only for the bikes its page names", () => {
    expect(ACCESSORIES.find((a) => a.id === "pro-spec-easy-tags")?.fits).toEqual(["Himalayan High (all versions)", "Himalayan Low (Pre 2020)", "Interceptor"]);
  });
  it("builds a WhatsApp price link that survives & and quotes", () => {
    const url = priceRequestUrl("919999900000", { id: "x", brandId: "rlz-carbon", name: `Heat Shield (LH & RH) "Special"`, fits: [] });
    expect(url.startsWith("https://wa.me/919999900000?text=")).toBe(true);
    expect(url.split("text=")[1]).not.toMatch(/[&"]/);
    expect(decodeURIComponent(url.split("text=")[1])).toContain(`Heat Shield (LH & RH) "Special"`);
  });
});
