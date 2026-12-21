import { describe, expect, it } from "vitest";
import { partByNumber } from "../catalog";
import { mrpFor, PRICELIST } from "./pricelist";

// Expected values were read straight from PRICELIST.xlsx (column D = part number with suffix, column F = MRP in rupees),
// not from the importer, so a bug in the importer cannot pass them.
describe("price list", () => {
  it("gives the MRP in paise for parts whose number and name both match the list", () => {
    expect(mrpFor("575139/F")).toBe(49000); // FILTER COMP, ENGINE OIL
    expect(mrpFor("148718/B")).toBe(9200); // Reservoir Tube Kit Rear M/C
    expect(mrpFor("144497")).toBe(4100); // CLUTCH ROD
    expect(mrpFor("574161/A")).toBe(53500); // TEMPERATURE SENSOR
    expect(mrpFor("RAD00004/B")).toBe(3000); // HOSE ( T-CONNECTOR TO CANISTER )
    expect(mrpFor("593351/A")).toBe(600); // NIPPLE
  });

  it("never prices a part from a different revision: the number must match exactly, suffix and all", () => {
    expect(mrpFor("146375/A")).toBeUndefined(); // the list has 146375 with no suffix
    expect(mrpFor("140129")).toBeUndefined(); // the list has 140129/C
    expect(mrpFor("586177/B")).toBeUndefined(); // the list has 586177/A only
  });

  it("leaves a part unpriced when the list names a different part under the same number", () => {
    expect(mrpFor("592253/A")).toBeUndefined(); // catalogue: Copper Washer - Disc; list: Speedometer
    expect(mrpFor("587221/A")).toBeUndefined(); // catalogue: Brake Pedal; list: Minor Kit - Front M/C
  });

  it("leaves a part unpriced when the list has the other side, left for right", () => {
    expect(mrpFor("143431")).toBeUndefined(); // catalogue: Spacer - RH; list: SPACER-LH
    expect(mrpFor("143432")).toBeUndefined();
    expect(mrpFor("590284/A")).toBeUndefined(); // catalogue: Sticker LH; list: STICKER RH
  });

  it("leaves a part unpriced when the sizes disagree", () => {
    expect(mrpFor("572019/B")).toBeUndefined(); // catalogue: M6 x 45; list: M6 x 20
  });

  it("knows nothing about numbers that are not in the catalogue", () => {
    expect(mrpFor("NOT-A-PART")).toBeUndefined();
    expect(mrpFor("")).toBeUndefined();
  });

  it("holds only real catalogue parts, in whole rupees as integer paise", () => {
    const entries = Object.entries(PRICELIST.prices);
    expect(entries.length).toBeGreaterThan(4000);
    for (const [partNo, paise] of entries) {
      expect(partByNumber(partNo), `${partNo} is not in the catalogue`).toBeDefined();
      expect(Number.isInteger(paise) && paise >= 100 && paise % 100 === 0, `${partNo}: ${paise}`).toBe(true);
    }
    expect(PRICELIST.importedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
