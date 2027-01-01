"use client";

import { CircleX, Minus, Plus } from "lucide-react";
import Link from "@/components/link";
import { useOptimistic, useState } from "react";
import { updateLine } from "@/app/actions";
import { FitChip } from "@/components/fit";
import { AskPrice, PriceTag } from "@/components/price";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import type { Fitment } from "@/server/fitment";

export type CartRow = {
  partNo: string; sellerId: string; slug: string; name: string; qty: number;
  /** demo builds only */ price: number;
  mrp?: number; askUrl: string;
  /** null when no bike is saved */ fit: Pick<Fitment, "state" | "splitAttr"> | null;
};

const LEAVE_MS = 220; // the .cart-row leave in globals.css

/** The cart's rows answer a tap at once; the server's answer then replaces the guess (and undoes it if the save failed). */
export function CartLines({ rows, max }: { rows: CartRow[]; max: number }) {
  const [shown, setQty] = useOptimistic(rows, (now, to: { row: CartRow; qty: number }) =>
    now.map((r) => (r.partNo === to.row.partNo && r.sellerId === to.row.sellerId ? { ...r, qty: to.qty } : r)));
  const [failed, setFailed] = useState(false);
  const change = (row: CartRow, qty: number) => async (form: FormData) => {
    setQty({ row, qty });
    // a removed row stays until it has closed, so the rows below slide up instead of jumping
    setFailed(false);
    try {
      await Promise.all([updateLine(form), qty === 0 && new Promise((done) => setTimeout(done, LEAVE_MS))]);
    } catch {
      setFailed(true); // no connection: the row goes back to what is really in the cart
    }
  };
  return (
    <>
    <p role="status" className="text-sm font-semibold text-accent-strong [&:not(:empty)]:p-4">{failed && s.cart.failed}</p>
    <ul className="cart-rows">
      {shown.map((r) => {
        const step = (to: number, label: string, Icon: typeof Plus, disabled: boolean) => (
          <form action={change(r, to)}>
            <Ids row={r} qty={to} />
            <button className="btn btn-quiet w-12 px-0" aria-label={`${label}: ${r.name}`} disabled={disabled}><Icon aria-hidden="true" className="size-4" /></button>
          </form>
        );
        return (
          <li key={`${r.partNo}|${r.sellerId}`} className="cart-row" data-leaving={r.qty === 0 || undefined}>
            <div className="min-h-0 overflow-hidden">
              <div className="p-4">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/parts/${r.slug}`} className="-my-3 block w-fit min-w-12 py-3 font-semibold break-words hover:text-accent">{r.name}</Link>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                      <span className="partno">{r.partNo}</span>
                      {r.fit && <FitChip state={r.fit.state} splitAttr={r.fit.splitAttr} />}
                    </p>
                  </div>
                  {SHOW_PRICES ? <p className="shrink-0 py-3 text-right font-bold">{formatINR(r.price * r.qty)}</p>
                    : r.mrp !== undefined ? <PriceTag mrp={r.mrp * Math.max(1, r.qty)} each={r.qty > 1 ? r.mrp : undefined} className="shrink-0 text-right" />
                    : <AskPrice href={r.askUrl} name={r.name} className="-mt-3 shrink-0 max-sm:max-w-28" />}
                </div>
                {r.fit?.state === "NO" && <p className="fit fit-NO mt-2"><CircleX aria-hidden="true" className="size-3.5 shrink-0" />{s.cart.warnNo}</p>}
                {r.fit?.state === "CHECK" && <p className="mt-2 text-sm text-check">{s.cart.warnCheck}</p>}
                <div className="mt-3 flex items-center gap-1">
                  {step(r.qty - 1, s.buy.less, Minus, r.qty <= 1)}
                  <span className="w-9 text-center font-semibold" aria-label={s.buy.qty}>{r.qty}</span>
                  {step(r.qty + 1, s.buy.more, Plus, r.qty >= max)}
                  <form action={change(r, 0)} className="ml-auto">
                    <Ids row={r} qty={0} />
                    <button className="link min-h-12 cursor-pointer text-sm" aria-label={`${s.cart.remove}: ${r.name}`}>{s.cart.remove}</button>
                  </form>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
    </>
  );
}

function Ids({ row, qty }: { row: CartRow; qty: number }) {
  return (
    <>
      <input type="hidden" name="part" value={row.partNo} />
      <input type="hidden" name="seller" value={row.sellerId} />
      <input type="hidden" name="qty" value={qty} />
    </>
  );
}
