import { cookies } from "next/headers";
import { AssemblingLogo } from "./assembling-logo";
import { BootOverlay } from "./boot-overlay";
import { BOOT_COOKIE } from "./cookie";

/** The intro, on the first page of a visit only: with the cookie set it renders nothing, so later pages carry none of its markup. */
export async function BootScreen() {
  if ((await cookies()).has(BOOT_COOKIE)) return null;
  return <BootOverlay><AssemblingLogo variant="boot" /></BootOverlay>;
}
