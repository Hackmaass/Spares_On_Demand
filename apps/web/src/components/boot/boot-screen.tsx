import { cookies } from "next/headers";
import { AssemblingLogo } from "./assembling-logo";
import { BootOverlay } from "./boot-overlay";
import { BOOT_COOKIE } from "./cookie";

/** The intro, on every full page load (opening the site, a reload, a link from a search result). Moving between pages inside the site keeps this layout mounted, so it does not replay. A skip cookie suppresses it (the test suite sets one). */
export async function BootScreen() {
  if ((await cookies()).has(BOOT_COOKIE)) return null;
  return <BootOverlay><AssemblingLogo variant="boot" /></BootOverlay>;
}
