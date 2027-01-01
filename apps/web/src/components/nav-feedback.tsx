"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { s } from "@/lib/strings";
import type { AssemblingLogo } from "./boot/assembling-logo";

/** The page a plain left click on this link would open inside the site, or null (other sites, new tabs, #jumps, the page you are on). */
function target(e: Event): HTMLAnchorElement | null {
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin) return null;
  return a.pathname + a.search === location.pathname + location.search ? null : a;
}

/**
 * Makes every page change answer at once, for all links, from one place:
 * loads the page while the mouse rests on the link, shows a red line the moment it is pressed, and closes the menu.
 * The page you are on stays until the next one is ready; only a slow one brings in the logo loader (docs/decisions/013).
 */
export function NavFeedback() {
  const router = useRouter();
  const here = `${usePathname()}?${useSearchParams()}`;
  const [going, setGoing] = useState(false);
  const [searching, startSearch] = useTransition();
  const pressed = useRef<HTMLElement | null>(null);
  const shown = useRef(here);
  const active = going || searching;

  // the logo's outlines are 14 KB: fetched once the page has settled, so they are here before a slow page needs them
  const [Logo, setLogo] = useState<typeof AssemblingLogo | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => import("./boot/assembling-logo").then((m) => setLogo(() => m.AssemblingLogo), () => {}), 2000);
    return () => clearTimeout(timer);
  }, []);

  // arrived, by a link or by Back: the wait is over
  const [last, setLast] = useState(here);
  if (last !== here) {
    setLast(here);
    setGoing(false);
  }

  useEffect(() => {
    // only on a real change: a menu opened before the scripts were ready must stay open
    if (shown.current !== here) document.querySelector<HTMLElement>("#menu:popover-open")?.hidePopover();
    shown.current = here;
    pressed.current?.removeAttribute("data-going");
    pressed.current = null;
  }, [here]);

  useEffect(() => {
    if (!going) return;
    // a page that never comes must not leave the loader up
    const timer = setTimeout(() => setGoing(false), 10_000);
    return () => clearTimeout(timer);
  }, [going]);

  useEffect(() => {
    let dwell: ReturnType<typeof setTimeout> | undefined;
    let clickedAt = { x: -9, y: -9 };
    const load = (a: HTMLAnchorElement) => router.prefetch(a.pathname + a.search, { kind: "full" } as Parameters<typeof router.prefetch>[1]);
    const over = (e: PointerEvent) => {
      clearTimeout(dwell);
      // after a click the new page slides in under a mouse that has not moved: that is not a wish to open what it landed on
      const still = Math.hypot(e.clientX - clickedAt.x, e.clientY - clickedAt.y) < 2;
      const a = e.pointerType === "mouse" && !still ? target(e) : null;
      if (a) dwell = setTimeout(() => load(a), 150); // a pointer only passing over loads nothing
    };
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (link) (link.closest(":popover-open") as HTMLElement | null)?.hidePopover();
      const a = target(e);
      if (!a) return;
      pressed.current?.removeAttribute("data-going");
      a.setAttribute("data-going", "");
      pressed.current = a;
      clickedAt = { x: e.clientX, y: e.clientY };
      clearTimeout(dwell); // the click loads it; a second copy would be waste
      setGoing(true);
    };
    // a plain form submit reloads the whole site, logo intro included. A transition also ends when the result is the page you are on
    const submit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (form.getAttribute("role") !== "search") return;
      (document.activeElement as HTMLElement | null)?.blur(); // puts the phone's keyboard away
      e.preventDefault();
      const query = new URLSearchParams([...new FormData(form)].filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)]));
      startSearch(() => router.push(`${form.getAttribute("action")}?${query}`));
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("click", click, true);
    document.addEventListener("submit", submit, true);
    return () => {
      clearTimeout(dwell);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("click", click, true);
      document.removeEventListener("submit", submit, true);
    };
  }, [router]);

  return (
    <>
      <div className="nav-line" data-active={active || undefined} aria-hidden="true" />
      {active && Logo && (
        <div className="nav-wait" role="status" aria-label={s.loading}><Logo variant="loader" /></div>
      )}
    </>
  );
}
