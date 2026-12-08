import { describe, expect, it } from "vitest";
import { figureById } from ".";
import { assembliesContaining, figureRows } from "./figure-view";

describe("diagram rows", () => {
  const abs = figureById("abs")!;
  it("lists every row with the book's quantity and assembly members", () => {
    const rows = figureRows(abs, null);
    expect(rows).toHaveLength(abs.items.length);
    expect(rows.find((r) => r.key === "A4")!.members).toEqual(["e", "f"]);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });
  it("names the assembly for a key that is not sold on its own", () => {
    expect(assembliesContaining(abs, "e")).toContain("A4");
    expect(assembliesContaining(abs, "zz")).toEqual([]);
  });
});
