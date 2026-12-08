"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { addToCart, type AddState } from "@/app/actions";
import { s } from "@/lib/strings";

const IDLE: AddState = { status: "idle", at: 0 };

/** The result toast is a live region that stays mounted, so screen readers hear it. */
export function AddResult({ state }: { state: AddState }) {
  const [hiddenAt, setHiddenAt] = useState(0);
  useEffect(() => {
    if (!state.at) return;
    const timer = setTimeout(() => setHiddenAt(state.at), 4000);
    return () => clearTimeout(timer);
  }, [state.at]);
  const show = state.status !== "idle" && hiddenAt !== state.at;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-24 z-50 flex justify-center lg:bottom-6">
      {show && (
        <div className="on-bar pointer-events-auto flex items-center gap-4 rounded-card bg-bar px-4 py-1 text-white shadow-card">
          <span>{state.status === "added" ? s.buy.added : state.status === "full" ? s.buy.full : s.buy.failed}</span>
          {state.status !== "failed" && (
            <Link href="/cart" className="inline-flex min-h-12 items-center font-semibold text-white underline">
              {s.buy.viewCart}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export function Stepper({ count, onChange }: { count: number; onChange: (next: number) => void }) {
  return (
    <div className="flex items-center" role="group" aria-label={s.buy.qty}>
      <button type="button" className="btn btn-quiet w-12 px-0" onClick={() => onChange(Math.max(1, count - 1))} disabled={count <= 1} aria-label={s.buy.less}><Minus aria-hidden="true" className="size-4" /></button>
      <output className="w-9 text-center font-semibold">{count}</output>
      <button type="button" className="btn btn-quiet w-12 px-0" onClick={() => onChange(Math.min(10, count + 1))} disabled={count >= 10} aria-label={s.buy.more}><Plus aria-hidden="true" className="size-4" /></button>
    </div>
  );
}

/**
 * `confirm`: the fit is not certain, so the buyer must tick that sentence first (native required checkbox).
 * `bar`: this one form becomes the phone's sticky buy bar, so quantity can never differ between two copies.
 */
export function AddToCart({ partNo, sellerId, qty = 1, name, withQty = false, buyNow = false, compact = false, confirm, bar }: {
  partNo: string; sellerId: string; qty?: number; name: string; withQty?: boolean; buyNow?: boolean; compact?: boolean; confirm?: string; bar?: ReactNode;
}) {
  const [state, action, pending] = useActionState(addToCart, IDLE);
  const [count, setCount] = useState(Math.min(10, qty));
  return (
    <form action={action}>
      <input type="hidden" name="item" value={`${partNo}|${sellerId}`} />
      <input type="hidden" name="qty" value={count} />
      {confirm && (
        <label className="mb-2 flex min-h-12 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" required className="size-5 shrink-0" />
          {confirm}
        </label>
      )}
      <div className={`flex flex-wrap items-center gap-2 ${bar ? "buybar" : ""}`}>
        {bar && <div className="mr-auto min-w-0 lg:hidden">{bar}</div>}
        {withQty && <div className={bar ? "max-lg:hidden" : ""}><Stepper count={count} onChange={setCount} /></div>}
        <button className={`btn ${compact ? "btn-outline px-3" : "btn-primary"} ${buyNow ? "flex-1" : ""}`} disabled={pending} aria-label={`${s.buy.add}: ${name}`}>
          {pending ? s.buy.adding : s.buy.add}
        </button>
        {buyNow && (
          <button className={`btn btn-outline flex-1 ${bar ? "max-lg:hidden" : ""}`} name="buy" value="1" disabled={pending} aria-label={`${s.buy.buyNow}: ${name}`}>
            {s.buy.buyNow}
          </button>
        )}
      </div>
      <AddResult state={state} />
    </form>
  );
}
