import { describe, expect, it } from "vitest";
import { displayName } from "./names";

describe("displayName", () => {
  it.each([
    ["CALIPER ASSY, REAR", "Caliper assembly, rear"],
    ["SPARK PLUG-M10", "Spark plug-M10"],
    ["HOSE, ABS, MOD TO RR CAL", "Hose, ABS, mod to RR cal"],
    ["MINI BLADE FUSE - 10A(RED)", "Mini blade fuse - 10A(RED)"],
  ])("tidies %s", (raw, shown) => expect(displayName(raw)).toBe(shown));
});
