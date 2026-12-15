// AES-256-GCM for phone and address (DPDP). Blob format: v1.<iv>.<tag>.<cipher>, each part base64url.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function keyBytes(key = process.env.DATA_KEY): Buffer {
  const bytes = Buffer.from(key ?? "", "base64");
  if (bytes.length !== 32) throw new Error("DATA_KEY must be 32 bytes, base64");
  return bytes;
}

export function encrypt(plain: string, key?: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyBytes(key), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv, cipher.getAuthTag(), data].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function decrypt(blob: string, key?: string): string {
  const [version, iv, tag, data] = blob.split(".");
  if (version !== "v1" || !iv || !tag || data === undefined) throw new Error("Unknown encrypted value");
  const decipher = createDecipheriv("aes-256-gcm", keyBytes(key), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}
