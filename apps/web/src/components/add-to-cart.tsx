"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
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
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex justify-center md:bottom-6">
      {show && (
        <div className={`frame ${state.status === "added" ? "frame-hot" : ""} pointer-events-auto flex items-center gap-4 px-3 py-1 font-semibold`}>
          <span>{state.status === "added" ? s.buy.added : state.status === "full" ? s.buy.full : s.buy.failed}</span>
          {state.status !== "failed" && (
            <Link href="/cart" className="link inline-flex min-h-12 items-center">
              {s.buy.viewCart}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export function AddToCart({ partNo, sellerId, qty = 1, withQty = false, compact = false, name }: {
  partNo: string; sellerId: string; qty?: number; withQty?: boolean; compact?: boolean; name: string;
}) {
  const [state, action, pending] = useActionState(addToCart, IDLE);
  const [count, setCount] = useState(Math.min(10, qty));
  const step = (d: number) => setCount((n) => Math.min(10, Math.max(1, n + d)));
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="item" value={`${partNo}|${sellerId}`} />
      <input type="hidden" name="qty" value={count} />
      {withQty && (
        <div className="flex items-center" role="group" aria-label={s.buy.qty}>
          <button type="button" className="btn btn-quiet w-12" onClick={() => step(-1)} disabled={count <= 1} aria-label={s.cart.less}>−</button>
          <output className="w-10 text-center text-lg font-bold">{count}</output>
          <button type="button" className="btn btn-quiet w-12" onClick={() => step(1)} disabled={count >= 10} aria-label={s.cart.more}>+</button>
        </div>
      )}
      <button className={`btn btn-gold ${compact ? "min-w-24" : "min-w-44"}`} disabled={pending} aria-label={compact ? `${s.buy.add}: ${name}` : undefined}>
        {pending ? s.buy.adding : compact ? s.buy.addShort : s.buy.add}
      </button>
      <AddResult state={state} />
    </form>
  );
}
