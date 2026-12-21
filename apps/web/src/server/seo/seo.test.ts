import { describe, expect, it } from "vitest";
import { CONFIGS } from "../bike";
import { parts } from "../catalog";
import { sitemapPaths } from ".";

describe("sitemapPaths", () => {
  const paths = sitemapPaths();

  it("has no duplicates and stays under the 50,000-URL limit of one sitemap file", () => {
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.length).toBeLessThan(50_000);
  });

  it("lists the home page, every bike and every part, and nothing private", () => {
    expect(paths).toContain("/");
    expect(paths).toContain("/about");
    for (const c of CONFIGS) expect(paths).toContain(`/bike/${c.id}`);
    expect(paths.filter((p) => p.startsWith("/parts/")).length).toBe(parts.length);
    expect(paths.filter((p) => /^\/(admin|staff|cart|checkout|account|garage|search)/.test(p) || p.endsWith("/service-kit"))).toEqual([]);
  });
});
