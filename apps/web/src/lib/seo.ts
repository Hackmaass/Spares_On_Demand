import type { Metadata } from "next";
import { s } from "./strings";

/** Canonical origin. SITE_URL wins; the live www address is the fallback so a missing variable never points links at localhost. */
export const SITE_URL = (process.env.SITE_URL || "https://www.sparesondemand.com").replace(/\/$/, "");

/** Only the live production deploy is indexed. Previews, local runs and tests stay hidden from search engines. */
export const INDEXABLE = process.env.VERCEL_ENV === "production";

/** For pages that belong to one visitor or one staff member: never indexed, even in production. */
export const PRIVATE: Pick<Metadata, "robots"> = { robots: { index: false, follow: false } };

/** A page that sets its own openGraph replaces the layout's whole object, so it spreads this one. */
export const OPEN_GRAPH = { siteName: s.brand, locale: "en_IN", type: "website" } as const;

/** Safe to place inside a <script type="application/ld+json"> tag: "<" can't close the tag early. */
export const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
