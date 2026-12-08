import { describe, expect, it } from "vitest";
import { fitment, rowsFor, type BikeContext, type FitRow } from ".";

const bike = (candidates: string[], more: Partial<BikeContext> = {}): BikeContext => ({ candidates, ...more });

describe("fitment", () => {
  const plain: FitRow[] = [{ configId: "a" }];
  const painted: FitRow[] = [{ configId: "a", colourId: "red" }, { configId: "a", colourId: "blue" }];
  const ranged: FitRow[] = [{ configId: "a", serialFrom: 100, serialTo: 200 }];

  it("is NOBIKE without a bike, and counts the bikes it fits", () => {
    expect(fitment(plain, null)).toEqual({ state: "NOBIKE", fitsCount: 1 });
    expect(fitment(plain, bike([])).state).toBe("NOBIKE");
  });
  it("is FITS when every candidate has a row", () => {
    expect(fitment(plain, bike(["a"])).state).toBe("FITS");
  });
  it("is NO when no candidate has a row", () => {
    expect(fitment(plain, bike(["b"])).state).toBe("NO");
    expect(fitment([], bike(["a"])).state).toBe("NO");
  });
  it("is CHECK(config) when candidates disagree", () => {
    expect(fitment(plain, bike(["a", "b"]))).toMatchObject({ state: "CHECK", splitAttr: "config" });
  });
  it("handles colour: match, mismatch, unknown", () => {
    expect(fitment(painted, bike(["a"], { colourId: "blue" })).state).toBe("FITS");
    expect(fitment(painted, bike(["a"], { colourId: "green" })).state).toBe("NO");
    expect(fitment(painted, bike(["a"]))).toMatchObject({ state: "CHECK", splitAttr: "colour" });
  });
  it("handles frame number ranges: inside, outside, unknown", () => {
    expect(fitment(ranged, bike(["a"], { vinSerial: 100 })).state).toBe("FITS");
    expect(fitment(ranged, bike(["a"], { vinSerial: 201 })).state).toBe("NO");
    expect(fitment(ranged, bike(["a"], { vinSerial: 99 })).state).toBe("NO");
    expect(fitment(ranged, bike(["a"]))).toMatchObject({ state: "CHECK", splitAttr: "frame_no" });
  });
  it("never says FITS for one of several versions", () => {
    const seat: FitRow[] = [{ configId: "a", version: true }];
    expect(fitment(seat, bike(["a"]))).toMatchObject({ state: "CHECK", splitAttr: "version" });
    expect(fitment(seat, bike(["a"], { colourId: "red" })).state).toBe("CHECK"); // a paint choice says nothing about seats
    expect(fitment(seat, bike(["b"])).state).toBe("NO");
    expect(fitment([...seat, { configId: "a" }], bike(["a"])).state).toBe("FITS"); // also listed for every version
    const paintedSeat: FitRow[] = [{ configId: "a", colourId: "red", version: true }];
    expect(fitment(paintedSeat, bike(["a"]))).toMatchObject({ splitAttr: "colour" });
    expect(fitment(paintedSeat, bike(["a"], { colourId: "red" }))).toMatchObject({ state: "CHECK", splitAttr: "version" });
    expect(fitment(paintedSeat, bike(["a"], { colourId: "blue" })).state).toBe("NO");
  });
  it("never turns NO into FITS by adding a candidate", () => {
    const all = ["a", "b", "c"];
    const rowSets: FitRow[][] = [[], plain, painted, ranged, [{ configId: "b" }, { configId: "c", colourId: "red" }], [{ configId: "b", version: true }]];
    const contexts: Partial<BikeContext>[] = [{}, { colourId: "red" }, { vinSerial: 150 }, { colourId: "x", vinSerial: 1 }];
    for (const rows of rowSets)
      for (const more of contexts)
        for (const first of all)
          for (const extra of all) {
            if (fitment(rows, bike([first], more)).state === "NO")
              expect(fitment(rows, bike([first, extra], more)).state).not.toBe("FITS");
          }
  });
});

describe("rowsFor (supersession)", () => {
  const rows = new Map<string, FitRow[]>([["old", [{ configId: "a" }]]]);
  it("inherits old rows only when backward compatible", () => {
    expect(rowsFor("new", rows, [{ oldId: "old", newId: "new", backwardCompatible: true }])).toHaveLength(1);
    expect(rowsFor("new", rows, [{ oldId: "old", newId: "new", backwardCompatible: false }])).toHaveLength(0);
  });
});
