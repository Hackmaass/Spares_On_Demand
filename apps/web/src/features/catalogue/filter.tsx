"use client";

import { Search } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

/** Boodmo's filter box: hides the [data-name] items under it that don't match, and groups left empty. */
export function Filter({ id, label, empty, children }: { id: string; label: string; empty: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [none, setNone] = useState(false);
  const apply = (value: string) => {
    const q = value.trim().toLowerCase();
    const items = [...(box.current?.querySelectorAll<HTMLElement>("[data-name]") ?? [])];
    for (const el of items) el.hidden = !el.dataset.name!.includes(q);
    for (const group of box.current?.querySelectorAll<HTMLElement>("[data-group]") ?? []) {
      group.hidden = !group.querySelector("[data-name]:not([hidden])");
      // a folded group that matches opens; clearing the box puts each back as it was
      if (group instanceof HTMLDetailsElement) group.open = q ? true : group.dataset.open === "1";
    }
    setNone(items.length > 0 && items.every((el) => el.hidden));
  };
  return (
    <>
      <div className="relative mb-3 max-w-md">
        <label htmlFor={id} className="sr-only">{label}</label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3 size-5 text-dim" />
        <input id={id} type="search" placeholder={label} className="field !pl-10" onChange={(e) => apply(e.target.value)} />
      </div>
      <p role="status" className="text-dim">{none ? empty : ""}</p>
      <div ref={box}>{children}</div>
    </>
  );
}
