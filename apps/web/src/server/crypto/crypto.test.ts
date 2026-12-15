import { randomBytes } from "node:crypto";
import { expect, test } from "vitest";
import { decrypt, encrypt } from "./index";

const key = randomBytes(32).toString("base64");

test("decrypt returns what encrypt was given, including non-Latin text and emoji", () => {
  const text = "आ 😀 12/B, Main Rd";
  expect(decrypt(encrypt(text, key), key)).toBe(text);
});

test("the same text encrypts differently each time", () => {
  expect(encrypt("9876543210", key)).not.toBe(encrypt("9876543210", key));
});

test("a changed blob is rejected", () => {
  const blob = encrypt("9876543210", key);
  const [v, iv, tag, data] = blob.split(".");
  const flipped = (data[0] === "A" ? "B" : "A") + data.slice(1); // first char: always carries real bits
  expect(() => decrypt([v, iv, tag, flipped].join("."), key)).toThrow();
});

test("another key cannot read it", () => {
  expect(() => decrypt(encrypt("secret", key), randomBytes(32).toString("base64"))).toThrow();
});

test("a key that is not 32 bytes is refused", () => {
  expect(() => encrypt("x", randomBytes(16).toString("base64"))).toThrow(/32 bytes/);
  expect(() => encrypt("x", "")).toThrow();
});

test("DATA_KEY from the environment is the default key", () => {
  process.env.DATA_KEY = key;
  expect(decrypt(encrypt("abc"))).toBe("abc");
});
