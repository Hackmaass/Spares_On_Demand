import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Loading from "@/app/loading";
import { AssemblingLogo } from "./assembling-logo";
import { MARK, WORD } from "./logo-paths";

const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;

describe("logo parts", () => {
  it("are the six parts of the mark and the eight of the wordmark, each part with somewhere to fly in from", () => {
    expect(MARK).toHaveLength(6);
    expect(MARK.filter((p) => p.tone === "red")).toHaveLength(4);
    expect(MARK.filter((p) => p.tone === "ink")).toHaveLength(2);
    expect(WORD).toHaveLength(8);
    expect(MARK.every((p) => p.d.startsWith("M") && (p.x !== 0 || p.y !== 0))).toBe(true);
  });
});

describe("assembling logo", () => {
  it("boot: draws all six parts, the wordmark and six leader tags, as decoration", () => {
    const html = renderToStaticMarkup(createElement(AssemblingLogo, { variant: "boot" }));
    expect(count(html, /class="asm-part/g)).toBe(6);
    expect(count(html, /class="asm-word"/g)).toBe(1);
    expect(count(html, /class="asm-tag"/g)).toBe(6);
    expect(html).toContain('aria-hidden="true"');
  });

  it("loader: the mark alone, no wordmark and no tags", () => {
    const html = renderToStaticMarkup(createElement(AssemblingLogo, { variant: "loader" }));
    expect(count(html, /class="asm-part/g)).toBe(6);
    expect(html).not.toContain("asm-word");
    expect(html).not.toContain("asm-tag");
  });
});

describe("loading screen", () => {
  it("announces itself as loading and shows the assembling mark", () => {
    const html = renderToStaticMarkup(createElement(Loading));
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-label="Loading"');
    expect(count(html, /class="asm-part/g)).toBe(6);
  });
});
