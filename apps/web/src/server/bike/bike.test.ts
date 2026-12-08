import { describe, expect, it } from "vitest";
import { CONFIGS, describeBike, parseSavedBike, pickerModels, serialiseBike } from ".";

describe("saved bike cookie", () => {
  it("still reads a cookie written by the GT 650 demo", () => {
    expect(parseSavedBike("continental-gt-650-bs6.ventura-blue")).toEqual({ configId: "continental-gt-650-bs6", colourId: "ventura-blue" });
  });
  it("drops what it doesn't know instead of guessing", () => {
    expect(parseSavedBike("no-such-bike")).toBeNull();
    expect(parseSavedBike("")).toBeNull();
    expect(parseSavedBike("classic-500-bs3.ventura-blue")).toEqual({ configId: "classic-500-bs3", colourId: undefined });
  });
  it("round-trips and describes", () => {
    const bike = parseSavedBike("meteor-350-fireball.fireball-red")!;
    expect(serialiseBike(bike)).toBe("meteor-350-fireball.fireball-red");
    expect(describeBike(bike)).toMatchObject({ label: "Meteor 350 · Fireball", paint: "Fireball Red" });
  });
  it("offers every book in the picker exactly once", () => {
    expect(pickerModels().flatMap((m) => m.variants.map((v) => v.id))).toEqual(CONFIGS.map((c) => c.id));
  });
});
