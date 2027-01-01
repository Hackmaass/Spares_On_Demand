import { cookies, headers } from "next/headers";
import { AssemblingLogo } from "./assembling-logo";
import { BootOverlay } from "./boot-overlay";
import { BOOT_COOKIE } from "./cookie";

/** The intro, on every full page load (opening the site, a reload, a link from a search result). Moving between pages inside the site keeps this layout mounted, so it does not replay. A skip cookie suppresses it (the test suite sets one), and crawlers get none: nobody watches there, and it is over 40% of a page's bytes. */
export async function BootScreen() {
  if ((await cookies()).has(BOOT_COOKIE)) return null;
  if (/bot\b|crawl|spider|slurp|externalhit|externalagent/i.test((await headers()).get("user-agent") ?? "")) return null;
  return <BootOverlay><AssemblingLogo variant="boot" /></BootOverlay>;
}
