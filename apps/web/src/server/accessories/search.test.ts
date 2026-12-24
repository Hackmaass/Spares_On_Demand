import { describe, expect, it } from "vitest";
import { ACCESSORIES } from ".";
import { listAccessories } from "./list";
import { searchAccessories } from "./search";

const ids = (q: string) => searchAccessories(q).map((l) => l.a.id);

describe("accessory search", () => {
  it("lists every product for the category's own name", () => {
    expect(searchAccessories("performance accessories")).toHaveLength(ACCESSORIES.length);
    expect(searchAccessories("Performance Accessory")).toHaveLength(ACCESSORIES.length);
  });
  it("finds a product by its name, a brand, or what it is", () => {
    expect(ids("atlas")).toEqual(expect.arrayContaining(["red-rooster-atlas", "red-rooster-atlas-pro"]));
    expect(ids("rlz")).toHaveLength(87);
    expect(ids("red rooster")).toHaveLength(32);
    expect(ids("ecu")[0]).toBe("powertronic-ecu");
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
  it("needs every bike word to name the same bike", () => {
    expect(ids("duke 390 clutch cover")).toContain("rlz-carbon-duke-clutch-cover-protector");
    expect(ids("duke 200 clutch cover")).toEqual([]);
    expect(ids("royal enfield brake pads").length).toBeLessThan(ids("brake pads").length);
    expect(ids("triumph tiger 900 battery")).toEqual(["crank1-battery-cb14s"]);
  });
  it("reads a bike's name with or without spaces, and never takes half of it for another bike", () => {
    for (const [split, joined] of [["cb 350", "cb350"], ["z 900", "z900"], ["cbr 650 r", "cbr650r"], ["r 15", "r15"], ["zx 10r", "zx10r"]]) {
      expect(ids(joined).length, joined).toBeGreaterThan(0);
      expect(ids(split).sort(), split).toEqual(ids(joined).sort());
      expect(listAccessories({ model: split }), split).toEqual(listAccessories({ model: joined }));
    }
    for (const { matched } of searchAccessories("r 15 brake pads")) expect(matched.every((f) => /R15/.test(f.model))).toBe(true);
    // "125" is a bike here, never the seal numbered 55-125
    for (const { matched } of searchAccessories("duke 125")) expect(matched.map((f) => f.model)).toEqual(expect.arrayContaining([expect.stringMatching(/125/)]));
    expect(ids("cfb90").length).toBeGreaterThan(1);
    expect(ids("stellar x")).toEqual(["red-rooster-stellar-x"]);
  });
  it("says which listed bike matched, with its position", () => {
    const front = searchAccessories("duke 390 brake pads").find((l) => l.a.code === "CFB606");
    expect(front?.matched).toEqual([{ make: "KTM", model: "390 Duke", years: "2014 onwards", note: "Front" }]);
  });
  it("finds an accessory by its own part number, with or without spaces", () => {
    expect(ids("CFB902")).toEqual(["crank1-carbon-pads-cfb902"]);
    expect(ids("cpf55-120")).toEqual(["crank1-fork-seal-cpf-55-120"]);
  });
  it("finds nothing for nonsense, empty input or a part number", () => {
    expect(ids("zzzzqq")).toEqual([]);
    expect(ids("   ")).toEqual([]);
    expect(ids("575139/F")).toEqual([]);
  });
});
