import { describe, expect, it } from "vitest";
import { clampView, fitSize, focusView, maxZoom, zoomAt } from "./zoom-math";

const box = { vw: 360, vh: 600 };
const fit = fitSize(1200, 900, box); // a landscape drawing in a portrait box fits to the width

describe("zoom maths", () => {
  it("fits the whole drawing inside the box", () => {
    expect(fit.w).toBeCloseTo(360);
    expect(fit.h).toBeCloseTo(270);
    expect(fitSize(900, 1200, box).h).toBeCloseTo(480); // portrait drawing: the width is the limit (360 of 480)
  });
  it("centres a drawing smaller than the box and keeps a bigger one from leaving a gap", () => {
    const whole = clampView({ s: 1, x: 99, y: 99 }, fit, box, 4);
    expect(whole).toEqual({ s: 1, x: 0, y: 165 });
    const zoomed = clampView({ s: 3, x: 50, y: -9999 }, fit, box, 4);
    expect(zoomed.x).toBe(0); // 3 * 360 = 1080 wide: the left edge cannot move right of the box edge
    expect(zoomed.y).toBe(600 - 810); // and the bottom edge cannot rise above the box bottom
  });
  it("never zooms out past the whole drawing or in past the cap", () => {
    expect(clampView({ s: 0.3, x: 0, y: 0 }, fit, box, 4).s).toBe(1);
    expect(clampView({ s: 9, x: 0, y: 0 }, fit, box, 4).s).toBe(4);
  });
  it("keeps the point under the fingers where it was while zooming", () => {
    const v = { s: 1.5, x: -40, y: 20 };
    const next = zoomAt(v, 200, 300, 3);
    const before = [(200 - v.x) / v.s, (300 - v.y) / v.s];
    const after = [(200 - next.x) / next.s, (300 - next.y) / next.s];
    expect(after[0]).toBeCloseTo(before[0]);
    expect(after[1]).toBeCloseTo(before[1]);
  });
  it("stops zooming where the picture would go soft", () => {
    expect(maxZoom(1200, 360, 3)).toBe(2.5); // 1.5*1200/(360*3) = 1.67, raised to the floor
    expect(maxZoom(1200, 360, 1)).toBe(5);
    expect(maxZoom(4000, 360, 1)).toBe(8);
    expect(maxZoom(300, 360, 2)).toBe(2.5);
  });
  it("centres a chosen key above the sheet", () => {
    const v = focusView(fit, box, 0.5, 0.5, 2, 100);
    // the drawing's middle sits at the middle of the 500px left above the sheet
    expect(v.x + 0.5 * fit.w * 2).toBeCloseTo(180);
    expect(v.y + 0.5 * fit.h * 2).toBeCloseTo(250);
  });
});
