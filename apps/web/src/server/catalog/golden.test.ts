import { describe, expect, it } from "vitest";
import { GT650 } from "../bike";
import { figureById, figures, partByNumber, partFitment, parts, SERVICE_BASKET } from ".";

// PROVISIONAL golden set: read off the parts book by the importer, NOT yet checked by a mechanic
// (docs/dev/09 §1). Replace with the mechanic's 50 pairs before launch.
const GOLDEN: [partNo: string, colour: string | undefined, expected: string][] = [
  ["575139/F", undefined, "FITS"],
  ["575139/F", "ventura-blue", "FITS"],
  ["RAB00082/A", "black-magic", "FITS"],
  ["RAK00054/A", undefined, "FITS"],
  ["148719", "black-magic", "FITS"],
  ["148719", "ice-queen", "NO"],
  ["148719", undefined, "CHECK"],
  ["148720", "ventura-blue", "FITS"],
  ["148722", "mister-clean", "NO"],
  ["148723", "mister-clean", "FITS"],
  ["148721", undefined, "CHECK"],
];

describe("fitment golden set", () => {
  it.each(GOLDEN)("%s with colour %s is %s", (no, colourId, expected) => {
    const part = partByNumber(no)!;
    expect(partFitment(part, { candidates: [GT650.id], colourId }).state).toBe(expected);
  });
});

describe("with no bike saved", () => {
  it("asks for the paint on a paint-specific part instead of saying it fits", () => {
    expect(partFitment(partByNumber("148720")!, null)).toMatchObject({ state: "CHECK", splitAttr: "colour" });
    expect(partFitment(partByNumber("575139/F")!, null).state).toBe("NOBIKE");
  });
});

describe("imported catalogue", () => {
  it("holds what the book holds", () => {
    expect(figures).toHaveLength(40);
    expect(parts).toHaveLength(843);
    expect(figures.flatMap((f) => f.items)).toHaveLength(984);
  });
  it("did not glue footnote digits onto part numbers", () => {
    for (const no of ["594703/A", "594551", "141093", "586032/B"]) expect(partByNumber(no), no).toBeDefined();
    expect(partByNumber("594703/A1")).toBeUndefined();
    expect(partByNumber("5945515")).toBeUndefined();
  });
  it("keeps rows aligned: number, name and quantity belong together", () => {
    const abs = figureById("abs")!.items;
    expect(abs.find((i) => i.key === "15")).toMatchObject({ partNo: "148601/A", desc: "BRACKET, REAR ABS HOSE", qty: 1 });
    expect(abs.find((i) => i.key === "40")).toMatchObject({ partNo: "500355" });
  });
  it("gives every part a unique page address", () => {
    expect(new Set(parts.map((p) => p.slug)).size).toBe(parts.length);
  });
  it("resolves the whole service basket", () => {
    expect(SERVICE_BASKET).toHaveLength(6);
  });
});
