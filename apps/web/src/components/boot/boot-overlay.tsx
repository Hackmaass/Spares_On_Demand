"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { s } from "@/lib/strings";

/**
 * The intro's frame. The CSS timeline ends it by itself (so a blocked script never strands anyone on it);
 * this only adds the extras: a tap or any key skips it and it is removed once finished. `data-armed` marks that skipping is live.
 */
export function BootOverlay({ children }: { children: ReactNode }) {
  const [skipped, setSkipped] = useState(false);
  const [gone, setGone] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    frame.current?.setAttribute("data-armed", "");
    const skip = () => setSkipped(true);
    window.addEventListener("keydown", skip, { once: true });
    return () => window.removeEventListener("keydown", skip);
  }, []);

  if (gone) return null;
  return (
    <div
      data-boot
      ref={frame}
      className={`boot on-bar${skipped ? " is-skipped" : ""}`}
      onPointerDown={() => setSkipped(true)}
      // the overlay's own fade ends it; the logo's parts also fire this as they finish, so only react to the overlay itself
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) setGone(true); }}
    >
      {children}
      <span className="boot-scan" aria-hidden="true" />
      <button type="button" className="boot-skip" onClick={() => setSkipped(true)}>{s.boot.skip}</button>
    </div>
  );
}
