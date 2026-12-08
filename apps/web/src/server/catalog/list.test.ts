import { describe, expect, it } from "vitest";
import { partsInCategory } from ".";
import { listParts, PAGE_SIZE } from "./list";

const GT = "continental-gt-650-bs6";
const tank = partsInCategory("tank");
const blue = { candidates: [GT], colourId: "ventura-blue" };

describe("listParts", () => {
  it("hides only parts that don't fit the saved bike and paint, and says how many", () => {
    const r = listParts(tank, blue, {});
    expect(r.hidden).toBeGreaterThan(0);
    expect(r.total + r.hidden).toBe(tank.length);
    expect(listParts(tank, blue, { showAll: true }).total).toBe(tank.length);
    expect(listParts(tank, null, {}).hidden).toBe(0);
  });
  it("lists fasteners after the parts people come for", () => {
    const names = partsInCategory("brakes", GT).map((p) => p.catalogueName);
    const firstFastener = names.findIndex((n) => /\bwasher\b/i.test(n));
    expect(firstFastener).toBeGreaterThan(10);
  });
  it("keeps a category to the bike's own sections", () => {
    expect(partsInCategory("tank", GT).length).toBeLessThan(tank.length);
  });
  it("survives junk paging and sorting input", () => {
    const r = listParts(tank, null, { page: "-4", sort: "drop table" });
    expect(r.page).toBe(1);
    expect(r.sort).toBe("relevance");
    expect(listParts(tank, null, { page: "999" }).items.length).toBeLessThanOrEqual(PAGE_SIZE);
  });
});
