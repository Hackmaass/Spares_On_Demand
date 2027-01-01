"use client";

import Link from "@/components/link";
import { useActionState, useState } from "react";
import { addToCart, type AddState } from "@/app/actions";
import { AddLabel, AddResult, useAdded } from "@/components/add-to-cart";
import { FitChip } from "@/components/fit";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import type { FitState } from "@/server/fitment";

export type KitLine = { item: string; name: string; partNo: string; slug: string; qty: number; price: number; state: FitState };

export function Basket({ lines }: { lines: KitLine[] }) {
  // a line that does not fit the saved bike starts unticked
  const [off, setOff] = useState<string[]>(() => lines.filter((l) => l.state === "NO" || l.state === "CHECK").map((l) => l.item));
  const [state, action, pending] = useActionState(addToCart, { status: "idle", at: 0 } as AddState);
  const { button, done } = useAdded(state);
  const on = lines.filter((l) => !off.includes(l.item));
  const total = on.reduce((n, l) => n + l.price * l.qty, 0);
  return (
    <form action={action}>
      <ul className="card row-list">
        {lines.map((l) => (
          <li key={l.item} className="flex items-center gap-2 p-3">
            <label className="grid size-12 shrink-0 cursor-pointer place-items-center">
              <input type="checkbox" name="item" value={l.item} className="size-5" checked={!off.includes(l.item)}
                onChange={(e) => setOff((o) => (e.target.checked ? o.filter((x) => x !== l.item) : [...o, l.item]))} />
              <span className="sr-only">{s.kit.include(l.name)}</span>
            </label>
            <input type="hidden" name={`qty:${l.item}`} value={l.qty} />
            <div className="min-w-0 flex-1">
              <Link href={`/parts/${l.slug}`} className="-my-3 block w-fit min-w-12 py-3 font-semibold break-words hover:text-accent">{l.name}</Link>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                <span className="partno">{l.partNo}</span>
                <span>× {l.qty}</span>
                <FitChip state={l.state} />
              </p>
            </div>
            {SHOW_PRICES && (
              <p className="shrink-0 text-right">
                <span className="block font-bold">{formatINR(l.price * l.qty)}</span>
                <span className="text-xs text-dim">{s.demo.price}</span>
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="buybar mt-4 flex flex-wrap items-center justify-between gap-3">
        {SHOW_PRICES ? <p>{s.kit.total} <strong className="text-2xl">{formatINR(total)}</strong></p> : <span className="max-lg:hidden" />}
        <button ref={button} aria-busy={pending || undefined} data-done={done || undefined} className="btn btn-primary min-w-48 max-lg:flex-1" disabled={pending || !on.length}>
          <AddLabel done={done}>{on.length ? s.kit.add(on.length) : s.kit.empty}</AddLabel>
        </button>
      </div>
      <AddResult state={state} />
    </form>
  );
}
