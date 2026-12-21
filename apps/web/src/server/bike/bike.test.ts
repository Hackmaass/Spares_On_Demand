import { describe, expect, it } from "vitest";
import { CONFIGS, describeBike, parseSavedBike, pickerMakes, serialiseBike } from ".";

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
  it("offers every book in the picker exactly once, under Royal Enfield", () => {
    const ids = pickerMakes().flatMap((m) => m.models.flatMap((md) => md.variants.map((v) => v.id)));
    expect(ids.sort()).toEqual(CONFIGS.map((c) => c.id).sort());
    expect(CONFIGS.every((c) => c.makeId === "royal-enfield")).toBe(true);
  });
  it("lists the 12 makes in order and marks the ones without a book as soon", () => {
    const makes = pickerMakes();
    expect(makes.map((m) => m.name)).toEqual(["Royal Enfield", "Kawasaki", "Bajaj", "Triumph", "Jawa", "Yezdi", "Husqvarna", "KTM", "Honda", "Suzuki", "Harley-Davidson", "Yamaha"]);
    expect(makes.filter((m) => m.soon).map((m) => m.id)).toEqual(makes.slice(1).map((m) => m.id));
    expect(makes[0].soon).toBe(false);
  });
  it("keeps an old cookie describing the same bike", () => {
    expect(describeBike(parseSavedBike("continental-gt-650-bs6.ventura-blue"))?.label).toBe("Continental GT 650 · BS6");
  });
});
