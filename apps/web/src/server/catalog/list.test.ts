import { describe, expect, it } from "vitest";
import { partsInCategory } from ".";
import { groupParts, listParts, PAGE_SIZE, placeOf } from "./list";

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
    const names = partsInCategory("engine", GT).map((p) => p.catalogueName);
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
  it("groups a category by where parts sit, with every part in exactly one group", () => {
    const brakes = partsInCategory("engine", GT);
    const groups = groupParts(brakes, GT, "engine");
    expect(groups.length).toBeGreaterThan(1);
    expect(groups.reduce((n, g) => n + g.parts.length, 0)).toBe(brakes.length);
    expect(groups.map((g) => g.title)).toEqual([...groups.map((g) => g.title)].sort((a, b) => a.localeCompare(b)));
    for (const g of groups) for (const p of g.parts) expect(placeOf(p, GT, "engine")).toBe(g.title);
  });
  it("puts fasteners after the named parts inside a group", () => {
    for (const g of groupParts(partsInCategory("engine"), undefined, "engine")) {
      const fastener = g.parts.map((p) => /(washer|screr?w|bolt|nut|circlip|clip|o[\s-]?ring)/i.test(p.catalogueName));
      expect(fastener).toEqual([...fastener].sort((a, b) => Number(a) - Number(b)));
    }
  });
});
