import { describe, expect, it } from "vitest";
import { metadata } from "@/app/about/page";

describe("About page metadata", () => {
  it("sets no robots rule of its own, so it follows the site-wide indexing rule", () => {
    expect(metadata.robots).toBeUndefined();
    expect(metadata.title).toBeTruthy();
    expect(metadata.description).toBeTruthy();
  });
});
