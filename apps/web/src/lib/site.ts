import { headers } from "next/headers";

/** Absolute links for emails and WhatsApp. SITE_URL wins; the request's host is only a fallback for local work. */
export async function siteOrigin(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`;
}
