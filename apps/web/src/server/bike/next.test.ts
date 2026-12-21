import { describe, expect, it } from "vitest";
import { safeNext } from "./next";

describe("safeNext", () => {
  it("accepts only real category paths", () => {
    expect(safeNext("/c/engine")).toBe("/c/engine");
    for (const bad of ["//evil.com", "/c/../admin", "https://x.com/c/engine", "/c/not-a-category", "/c/engine?x=1", "/c/engine/", "", undefined, null, 3]) {
      expect(safeNext(bad), String(bad)).toBeNull();
    }
  });
});
