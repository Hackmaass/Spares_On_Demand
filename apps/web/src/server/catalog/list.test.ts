import { describe, expect, it } from "vitest";
import { GT650 } from "../bike";
import { partsInCategory } from ".";
import { listParts, PAGE_SIZE } from "./list";

const tank = partsInCategory("tank");
const blue = { candidates: [GT650.id], colourId: "ventura-blue" };

describe("listParts", () => {
  it("hides only parts that don't fit the saved paint, and says how many", () => {
    const r = listParts(tank, blue, {});
    expect(r.hidden).toBeGreaterThan(0);
    expect(r.total + r.hidden).toBe(tank.length);
    expect(listParts(tank, blue, { showAll: true }).total).toBe(tank.length);
    expect(listParts(tank, null, {}).hidden).toBe(0);
  });
  it("survives junk paging and sorting input", () => {
    const r = listParts(tank, null, { page: "-4", sort: "drop table" });
    expect(r.page).toBe(1);
    expect(r.sort).toBe("relevance");
    expect(listParts(tank, null, { page: "999" }).items.length).toBeLessThanOrEqual(PAGE_SIZE);
  });
});
