"use client";

import { useEffect } from "react";

const SLOP = 8; // px before a touch counts as a drag, so taps and list scrolling are left alone

/** Lets a finger push the open menu back to the left and a bottom sheet back down: out the way they came in. Buttons still close them too. */
export function SheetSwipe() {
  useEffect(() => {
    const attached = new Map<HTMLElement, () => void>();
    const attach = (el: HTMLElement) => {
      const side = el.classList.contains("drawer");
      let start: { x: number; y: number } | null = null;
      let last = { at: 0, by: 0, speed: 0 };
      let dragging = false;
      const begin = (e: TouchEvent) => {
        const t = e.touches[0];
        start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        last = { at: e.timeStamp, by: 0, speed: 0 };
      };
      const move = (e: TouchEvent) => {
        if (!start) return;
        const dx = e.touches[0].clientX - start.x;
        const dy = e.touches[0].clientY - start.y;
        const [along, across] = side ? [-dx, dy] : [dy, dx];
        if (!dragging) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < SLOP) return;
          // scrolling the list, or a sheet not yet at its top: the browser keeps this touch
          if (along <= Math.abs(across) || (!side && el.scrollTop > 0)) { start = null; return; }
          dragging = true;
          el.style.transition = "none";
        }
        if (e.cancelable) e.preventDefault();
        const by = Math.max(0, along);
        if (e.timeStamp > last.at) last = { at: e.timeStamp, by, speed: (by - last.by) / (e.timeStamp - last.at) };
        el.style.translate = side ? `${-by}px 0` : `0 ${by}px`;
      };
      const end = (e: TouchEvent) => {
        start = null;
        if (!dragging) return;
        dragging = false;
        const size = side ? el.offsetWidth : el.offsetHeight;
        // the stylesheet's own transition takes over from where the finger let go
        el.style.transition = "";
        void el.offsetWidth;
        el.style.translate = "";
        if (e.type === "touchend" && (last.by > size * 0.35 || (last.speed > 0.5 && e.timeStamp - last.at < 80))) el.hidePopover();
      };
      el.addEventListener("touchstart", begin, { passive: true });
      el.addEventListener("touchmove", move, { passive: false }); // only while open, so page scrolling never waits for it
      el.addEventListener("touchend", end);
      el.addEventListener("touchcancel", end);
      attached.set(el, () => {
        el.removeEventListener("touchstart", begin);
        el.removeEventListener("touchmove", move);
        el.removeEventListener("touchend", end);
        el.removeEventListener("touchcancel", end);
      });
    };
    const toggled = (e: Event) => {
      const el = e.target as HTMLElement;
      if (!el.matches?.(".sheet, .drawer")) return;
      attached.get(el)?.();
      attached.delete(el);
      // from 640px the sheet is a centred dialog, with nowhere to be pushed to
      if ((e as ToggleEvent).newState === "open" && (el.classList.contains("drawer") || matchMedia("(width < 40rem)").matches)) attach(el);
    };
    const touch = () => {}; // iOS Safari shows :active only on a page that listens for touches
    document.addEventListener("toggle", toggled, true);
    document.addEventListener("touchstart", touch, { passive: true });
    return () => {
      document.removeEventListener("toggle", toggled, true);
      document.removeEventListener("touchstart", touch);
      attached.forEach((off) => off());
    };
  }, []);
  return null;
}
