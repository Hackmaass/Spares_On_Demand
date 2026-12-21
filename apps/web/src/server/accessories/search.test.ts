import { describe, expect, it } from "vitest";
import { ACCESSORIES } from ".";
import { searchAccessories } from "./search";

const ids = (q: string) => searchAccessories(q).map((a) => a.id);

describe("accessory search", () => {
  it("lists every product for the category's own name", () => {
    expect(searchAccessories("performance accessories")).toHaveLength(ACCESSORIES.length);
    expect(searchAccessories("Performance Accessory")).toHaveLength(ACCESSORIES.length);
  });
  it("finds a product by its name, a brand, or what it is", () => {
    expect(ids("atlas")).toEqual(expect.arrayContaining(["red-rooster-atlas", "red-rooster-atlas-pro"]));
    expect(ids("rlz")).toHaveLength(16);
    expect(ids("red rooster")).toHaveLength(20);
    expect(ids("ecu")).toEqual(["powertronic-ecu"]);
    expect(ids("heel guard")).toContain("rlz-carbon-interceptor-650-heel-guard");
  });
  it("maps rider words to the catalogue's: silencer and muffler find exhausts", () => {
    expect(ids("silencer")).toEqual(expect.arrayContaining(["red-rooster-atlas", "red-rooster-vertex"]));
    expect(ids("muffler").length).toBe(ids("exhaust").length);
    expect(ids("mudguard")).toContain("rlz-carbon-himalayan-front-fender");
  });
  it("matches the bikes a product is listed for, with every word needed", () => {
    expect(ids("himalayan exhaust")).toContain("red-rooster-vertex");
    expect(ids("himalayan exhaust")).not.toContain("red-rooster-atlas");
    expect(ids("classic 650 exhaust")).toContain("red-rooster-atlas");
  });
  it("puts a product whose name matches before one that only mentions the word", () => {
    expect(ids("vertex")[0]).toMatch(/^red-rooster-vertex/);
  });
  it("finds nothing for nonsense, empty input or a part number", () => {
    expect(ids("zzzzqq")).toEqual([]);
    expect(ids("   ")).toEqual([]);
    expect(ids("575139/F")).toEqual([]);
  });
});
