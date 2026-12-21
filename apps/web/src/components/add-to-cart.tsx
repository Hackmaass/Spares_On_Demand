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
        <div className="toast on-bar pointer-events-auto flex items-center gap-4 rounded-card bg-bar px-4 py-1 text-white shadow-card">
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
 * `quiet`: an outlined button, for rows in a long list where one red button per row would drown the page.
 * `bar`: adds the phone's sticky buy bar inside this same form, so both buttons send the same quantity.
 * With `confirm`, the bar only leads to the sentence to tick: it must not look like a certain fit.
 */
export function AddToCart({ partNo, sellerId, qty = 1, name, withQty = false, buyNow = false, compact = false, quiet = false, confirm, bar }: {
  partNo: string; sellerId: string; qty?: number; name: string; withQty?: boolean; buyNow?: boolean; compact?: boolean; quiet?: boolean; confirm?: string; bar?: ReactNode;
}) {
  const [state, action, pending] = useActionState(addToCart, IDLE);
  const [count, setCount] = useState(Math.min(10, qty));
  return (
    <form action={action} id={`buy-${sellerId}-${partNo}`} className="scroll-mt-28">
      <input type="hidden" name="item" value={`${partNo}|${sellerId}`} />
      <input type="hidden" name="qty" value={count} />
      {confirm && (
        <label className="mb-2 flex min-h-12 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" required className="size-5 shrink-0" />
          {confirm}
        </label>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {withQty && <div className={buyNow ? "basis-full" : "max-sm:basis-full"}><Stepper count={count} onChange={setCount} /></div>}
        <button className={`btn ${quiet ? "btn-quiet" : "btn-primary"} whitespace-nowrap ${compact ? "px-3" : ""} ${buyNow ? "flex-1" : ""}`} disabled={pending} aria-label={`${s.buy.add}: ${name}`}>
          {pending ? s.buy.adding : compact ? s.buy.addShort : s.buy.add}
        </button>
        {buyNow && (
          <button className="btn btn-outline flex-1 whitespace-nowrap" name="buy" value="1" disabled={pending} aria-label={`${s.buy.buyNow}: ${name}`}>
            {s.buy.buyNow}
          </button>
        )}
      </div>
      {bar && (
        <div className="buybar flex items-center gap-3 lg:hidden">
          <div className="mr-auto min-w-0">{bar}</div>
          {confirm ? (
            <a href={`#buy-${sellerId}-${partNo}`} className="btn btn-outline">{s.fit.review}</a>
          ) : (
            <button className="btn btn-primary" disabled={pending} aria-label={`${s.buy.add}: ${name}`}>{pending ? s.buy.adding : s.buy.add}</button>
          )}
        </div>
      )}
      <AddResult state={state} />
    </form>
  );
}
