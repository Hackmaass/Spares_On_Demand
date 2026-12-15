import { describe, expect, it } from "vitest";
import { isAdmin, testLoginAllowed } from ".";

describe("isAdmin", () => {
  it("matches a listed email, ignoring case and spaces", () => {
    expect(isAdmin("a@X.com", " A@x.com , b@x.com")).toBe(true);
    expect(isAdmin("b@x.com", "a@x.com,b@x.com")).toBe(true);
  });
  it("lets nobody in when the list is empty or missing, or the email is missing", () => {
    expect(isAdmin("a@x.com", "")).toBe(false);
    expect(isAdmin("a@x.com", undefined)).toBe(false);
    expect(isAdmin("a@x.com", " , ")).toBe(false);
    expect(isAdmin(null, "a@x.com")).toBe(false);
    expect(isAdmin("", ",")).toBe(false);
  });
  it("does not match part of an address", () => {
    expect(isAdmin("a@x.com", "aa@x.com")).toBe(false);
    expect(isAdmin("a@x.co", "a@x.com")).toBe(false);
  });
});

describe("testLoginAllowed", () => {
  it("needs E2E_LOGIN=1", () => {
    expect(testLoginAllowed({})).toBe(false);
    expect(testLoginAllowed({ E2E_LOGIN: "0" })).toBe(false);
    expect(testLoginAllowed({ E2E_LOGIN: "1" })).toBe(true);
    expect(testLoginAllowed({ E2E_LOGIN: "1", VERCEL_ENV: "preview" })).toBe(true);
  });
  it("is never allowed in production, whatever else is set", () => {
    expect(testLoginAllowed({ E2E_LOGIN: "1", VERCEL_ENV: "production" })).toBe(false);
  });
});
