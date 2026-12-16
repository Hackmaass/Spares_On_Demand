import { expect, it } from "vitest";
import { formatQuote } from "./money";

it("shows a quote's paise only when there are some", () => {
  expect(formatQuote(125000)).toBe("₹1,250");
  expect(formatQuote(125050)).toBe("₹1,250.50");
  expect(formatQuote(5)).toBe("₹0.05");
});
