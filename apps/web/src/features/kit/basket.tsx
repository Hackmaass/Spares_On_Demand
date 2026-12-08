"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addToCart, type AddState } from "@/app/actions";
import { AddResult } from "@/components/add-to-cart";
import { FitChip } from "@/components/fit";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import type { FitState } from "@/server/fitment";

export type KitLine = { item: string; name: string; partNo: string; slug: string; qty: number; price: number; state: FitState };

export function Basket({ lines }: { lines: KitLine[] }) {
  const [off, setOff] = useState<string[]>([]);
  const [state, action, pending] = useActionState(addToCart, { status: "idle", at: 0 } as AddState);
  const on = lines.filter((l) => !off.includes(l.item));
  const total = on.reduce((n, l) => n + l.price * l.qty, 0);
  return (
    <form action={action}>
      {/* each line is one layer of the build: tick off what you don't need */}
      <ul className="row-list border-y-2 border-line">
        {lines.map((l) => (
          <li key={l.item} className="flex items-center gap-3 py-3">
            <label className="grid size-12 shrink-0 cursor-pointer place-items-center">
              <input type="checkbox" name="item" value={l.item} className="size-6 accent-gold" checked={!off.includes(l.item)}
                onChange={(e) => setOff((o) => (e.target.checked ? o.filter((x) => x !== l.item) : [...o, l.item]))} />
              <span className="sr-only">{s.kit.include(l.name)}</span>
            </label>
            <input type="hidden" name={`qty:${l.item}`} value={l.qty} />
            <div className="min-w-0 flex-1">
              <Link href={`/parts/${l.slug}`} className="inline-flex min-h-12 items-center font-semibold break-words hover:text-cyan">{l.name}</Link>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                <span className="partno">{l.partNo}</span>
                <span>× {l.qty}</span>
                <FitChip state={l.state} />
              </p>
            </div>
            <p className="shrink-0 text-right">
              <span className="block font-bold">{formatINR(l.price * l.qty)}</span>
              <span className="text-xs text-dim">{s.demo.price}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xl">{s.kit.total} <strong className="text-3xl">{formatINR(total)}</strong></p>
        <button className="btn btn-gold min-w-48" disabled={pending || !on.length}>
          {pending ? s.buy.adding : on.length ? s.kit.add(on.length) : s.kit.none}
        </button>
      </div>
      <AddResult state={state} />
    </form>
  );
}
