import { describe, expect, it } from "vitest";
import { looksLikePartNo, normalisePartNo, search } from ".";

describe("part number search", () => {
  it("normalises separators and case", () => {
    expect(normalisePartNo(" 575139/f ")).toBe("575139F");
  });
  it.each(["575139/F", "575139F", "575139", "575139-f", "575139 F"])("finds the oil filter from %s", (q) => {
    expect(search(q).exact?.partNo).toBe("575139/F");
  });
  it("recognises part-number shapes only", () => {
    expect(looksLikePartNo("RAB00082/A")).toBe(true);
    expect(looksLikePartNo("oil filter")).toBe(false);
    expect(looksLikePartNo("650")).toBe(false);
  });
  it("shows the listed part for a newer number the book only mentions in a footnote", () => {
    const r = search("RLM00015/A");
    expect(r.parts[0].partNo).toBe("570244/C");
    expect(r.note).toMatchObject({ kind: "supersededBy", from: "570244/C", to: "RLM00015/A" });
    expect(r.exact).toBeUndefined(); // never redirect silently to a different number
  });
});

describe("text search", () => {
  it("finds parts by rider words and ignores bike words", () => {
    expect(search("gt 650 oil filter").parts.map((p) => p.partNo)).toContain("575139/F");
  });
  it("answers the docs' own example", () => {
    expect(search("Classic 350 clutch plate").parts.length).toBeGreaterThan(0);
  });
  it("maps Hinglish to the book's words", () => {
    expect(search("tanki").parts.some((p) => p.catalogueName.includes("FUEL TANK"))).toBe(true);
    expect(search("indicator").parts.some((p) => p.catalogueName.includes("TRAFFICATOR"))).toBe(true);
  });
  it("returns nothing for nonsense or empty input", () => {
    expect(search("zzzzqq").parts).toEqual([]);
    expect(search("   ").parts).toEqual([]);
  });
});
