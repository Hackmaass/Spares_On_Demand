import { categoryById } from "../catalog";

/** Where the bike picker may send the shopper back to: a real category page, nothing else (no open redirect). */
export function safeNext(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const id = /^\/c\/([a-z0-9-]+)$/.exec(raw)?.[1];
  return id && categoryById(id) ? raw : null;
}
