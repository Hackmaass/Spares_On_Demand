import { describe, expect, it } from "vitest";
import { CONFIGS } from "../bike";
import { parts } from "../catalog";
import { SITEMAPS } from ".";

describe("SITEMAPS", () => {
  const paths = Object.values(SITEMAPS).flatMap((list) => list());

  it("has no duplicates and each file stays under the 50,000-URL limit", () => {
    expect(new Set(paths).size).toBe(paths.length);
    for (const list of Object.values(SITEMAPS)) expect(list().length).toBeLessThan(50_000);
  });

  it("lists the home page, every bike and every part, and nothing private", () => {
    expect(paths).toContain("/");
    expect(paths).toContain("/about");
    expect(paths).toContain("/policies/terms");
    expect(paths).not.toContain("/policies/privacy"); // still a placeholder
    for (const c of CONFIGS) expect(paths).toContain(`/bike/${c.id}`);
    expect(paths.filter((p) => p.startsWith("/parts/")).length).toBe(parts.length);
    expect(paths.filter((p) => /^\/(admin|staff|cart|checkout|account|garage|search)/.test(p) || p.endsWith("/service-kit"))).toEqual([]);
  });
});
