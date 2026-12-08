import { describe, expect, it } from "vitest";
import { figureById } from ".";
import { assembliesContaining, figureRows } from "./figure-view";

const GT = "continental-gt-650-bs6";

describe("diagram rows", () => {
  const abs = figureById(GT, "abs")!;
  it("lists every row with the book's quantity and assembly members", () => {
    const rows = figureRows(GT, abs, null);
    expect(rows).toHaveLength(abs.items.length);
    expect(rows.find((r) => r.key === "A4")!.members).toEqual(["e", "f"]);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });
  it("judges rows against the book on screen, and against another saved bike", () => {
    const tank = figureById(GT, "fuel-tank-black-magic")!;
    expect(figureRows(GT, tank, null)[0].state).toBe("CHECK");
    expect(figureRows(GT, tank, { candidates: [GT], colourId: "black-magic" })[0].state).toBe("FITS");
    expect(figureRows(GT, tank, { candidates: ["classic-500-bs3"] })[0].state).toBe("NO");
  });
  it("names the assembly for a key that is not sold on its own", () => {
    expect(assembliesContaining(abs, "e")).toContain("A4");
    expect(assembliesContaining(abs, "zz")).toEqual([]);
  });
});
