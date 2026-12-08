import { describe, expect, it } from "vitest";
import { family, namesAnotherBike, paintSections, placements, type Section } from "./variants";

const section = (id: string, title: string, rows: [key: string, partNo: string, desc?: string, remarks?: string][]): Section => ({
  id,
  title,
  items: rows.map(([key, partNo, desc = "PART", remarks]) => ({ key, partNo, desc, remarks })),
});
const rowsOf = (sections: Section[], partNo: string) => placements("c", sections).get(partNo)!.map((p) => p.row);

describe("versions in a parts book", () => {
  it("marks parts chosen by a code or machined size, not plain ordering remarks", () => {
    const book = [section("a", "Crankcase", [
      ["1", "B", "BEARING", "Order Journal Bearings wrt to Crankshaft code"],
      ["2", "K", "Cam Spindle Repair kit - 0.1mm oversize"],
      ["3", "G", "TOURING SEAT", "To be ordered through GMA"],
    ])];
    expect(rowsOf(book, "B")[0].version).toBe(true);
    expect(rowsOf(book, "K")[0].version).toBe(true);
    expect(rowsOf(book, "G")).toEqual([{ configId: "c" }]);
  });

  it("spots a row that names a different bike", () => {
    const c350 = { modelId: "classic-350", emission: "BS3" } as const;
    for (const text of ["VALVE REPAIR MAJOR KIT (UCE 500CC)", "Spark Plug Kit Bu. 500 Carburetor", "CYLINDER BARREL ASSY-TB350", "2D Accessories Classic 500 V2", "Tail lamp - Electra"]) {
      expect(namesAnotherBike(text, c350), text).toBe(true);
    }
    for (const text of ["10/50/70K Kit C350/B350-BS4&BS3,B500-BS3", "Spark plug kit 350cc Domestic", "COVER BATTERY CARRIER - CLASSIC TAN", "FLANGED BOLT M8X1.25 X 500", "TB ADAPTOR"]) {
      expect(namesAnotherBike(text, c350), text).toBe(false);
    }
    const him = { modelId: "himalayan", emission: "BS6" } as const;
    expect(namesAnotherBike("Star Index & Stopper Kit_Himalayan BSIV", him)).toBe(true);
    expect(namesAnotherBike("Fork oil seal kit - TB 350 & 500cc", him)).toBe(true);
    expect(namesAnotherBike("CAM CHAIN_HIM_BSVI", him)).toBe(false);
    expect(namesAnotherBike("ECU (650EFI-BS6-OBD1)", { modelId: "continental-gt-650", emission: "BS6" })).toBe(false);
  });

  it("is not talked out of it by a heading that names the right bike", () => {
    const book = [{ ...section("k", "Kits", [["1", "BIG", "VALVE KIT (UCE 500CC)"], ["2", "OK", "VALVE KIT (UCE 350CC)"]]), raw: "Kits Classic 350 BSIII" }];
    expect(placements("classic-350-bs3", book).get("BIG")![0].row.version).toBe(true);
    expect(placements("classic-350-bs3", book).get("OK")![0].row.version).toBeUndefined();
  });

  it("groups alternative sections", () => {
    expect(family("Caliper Assembly (BBI)")).toBe(family("Caliper Assembly (Old Type - P)"));
    expect(family("Front Wheel SPOKES")).toBe(family("Front Alloy Wheel"));
    expect(family("Fuel Tank Ice Queen")).toBe("fuel tank");
    expect(family("Front Wheel")).not.toBe(family("Rear Wheel"));
  });

  it("marks a part listed in only one of two like sections, not one listed in both", () => {
    const book = [section("seat", "Seat", [["1", "LOW"], ["2", "BOLT"]]), section("seat-2", "Seat", [["1", "TALL"], ["2", "BOLT"]])];
    expect(rowsOf(book, "LOW")).toEqual([{ configId: "c", version: true }]);
    expect(rowsOf(book, "BOLT")).toEqual([{ configId: "c" }, { configId: "c" }]);
  });

  it("marks several numbers on one key, conditional remarks, and a lone old-type section", () => {
    const book = [
      section("a", "Air Filter", [["1", "P1"], ["1", "P2"], ["2", "P3", "BADGE", "Applicable only for customised tanks"], ["3", "P4"]]),
      section("b", "Silencer (New Type)", [["1", "P5"]]),
    ];
    for (const no of ["P1", "P2", "P3", "P5"]) expect(rowsOf(book, no)[0].version, no).toBe(true);
    expect(rowsOf(book, "P4")).toEqual([{ configId: "c" }]);
  });

  it("reads paints from titles or from the tank row, and only when every tank section names its own", () => {
    const titled = [section("t1", "Fuel Tank Black Magic", [["1", "A"]]), section("t2", "Fuel Tank Ice Queen", [["1", "B"]])];
    expect([...paintSections(titled).values()].map((p) => p.id)).toEqual(["black-magic", "ice-queen"]);
    expect(rowsOf(titled, "A")).toEqual([{ configId: "c", colourId: "black-magic" }]);

    const inRow = [
      section("t1", "Fuel Tank", [["A1", "A", "FUEL TANK WITH STICKER - FIREBALL BLACK"]]),
      section("t2", "Fuel Tank", [["A1", "B", "FUEL TANK WITH STICKER-FIREBALL RED"]]),
    ];
    expect([...paintSections(inRow).values()].map((p) => p.id)).toEqual(["fireball-black", "fireball-red"]);

    const unnamed = [section("t1", "Fuel Tank", [["1", "A"]]), section("t2", "Fuel Tank", [["1", "B"]])];
    expect(paintSections(unnamed).size).toBe(0);
    expect(rowsOf(unnamed, "A")).toEqual([{ configId: "c", version: true }]);
    expect(paintSections([section("t", "Fuel Tank Assembly", [["1", "A"]])]).size).toBe(0);
  });
});
