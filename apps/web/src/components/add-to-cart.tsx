"use client";

import { Check, Minus, Plus } from "lucide-react";
import Link from "@/components/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { addToCart, type AddState } from "@/app/actions";
import { s } from "@/lib/strings";

const IDLE: AddState = { status: "idle", at: 0 };

/** A red dot goes from the pressed button to the cart in the header: where the part went. */
function flyToCart(from: Element | null | undefined) {
  const cart = document.querySelector("header [data-cart]");
  if (!from || !cart || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = cart.getBoundingClientRect();
  const x = b.left + b.width / 2 - (a.left + a.width / 2);
  const y = b.top + b.height / 2 - (a.top + a.height / 2);
  const dot = document.createElement("span");
  dot.className = "fly-dot";
  dot.setAttribute("aria-hidden", "true");
  dot.style.left = `${a.left + a.width / 2}px`;
  dot.style.top = `${a.top + a.height / 2}px`;
  document.body.append(dot);
  const flight = dot.animate(
    [{ transform: "scale(0.6)", opacity: 0 }, { transform: `translate(${x * 0.15}px, ${y * 0.15 - 24}px)`, opacity: 1, offset: 0.25 }, { transform: `translate(${x}px, ${y}px) scale(0.5)`, opacity: 1 }],
    { duration: 480, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
  );
  flight.onfinish = flight.oncancel = () => dot.remove();
}

/** What an add button shows: its label, a spinner while the server answers, then a tick for a moment. The width never changes. */
export function useAdded(state: AddState) {
  const button = useRef<HTMLButtonElement>(null);
  const [seen, setSeen] = useState(0);
  useEffect(() => {
    if (state.status !== "added") return;
    // of the form's two buttons (page and phone bar), the one on screen
    flyToCart(button.current?.checkVisibility() ? button.current : button.current?.form?.querySelector(".buybar button"));
    const timer = setTimeout(() => setSeen(state.at), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  return { button, done: state.status === "added" && seen !== state.at };
}

export function AddLabel({ done, children }: { done: boolean; children: ReactNode }) {
  return <><span>{children}</span><Check aria-hidden="true" className="btn-tick size-5" strokeWidth={3} data-on={done || undefined} /></>;
}

/** The result toast is a live region that stays mounted, so screen readers hear it. */
export function AddResult({ state }: { state: AddState }) {
  const [hiddenAt, setHiddenAt] = useState(0);
  useEffect(() => {
    if (!state.at) return;
    const timer = setTimeout(() => setHiddenAt(state.at), 4000);
    return () => clearTimeout(timer);
  }, [state.at]);
  if (state.status === "idle") return <div role="status" aria-live="polite" />;
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-6">
      {/* stays in place while it fades out; a new key for each add, so it is announced and comes in again */}
        <div key={state.at} data-gone={hiddenAt === state.at || undefined} className="toast on-bar pointer-events-auto flex items-center gap-4 rounded-card bg-bar px-4 py-1 text-white shadow-card">
          <span>{state.status === "added" ? s.buy.added : state.status === "full" ? s.buy.full : s.buy.failed}</span>
          {state.status !== "failed" && (
            <Link href="/cart" className="inline-flex min-h-12 items-center font-semibold text-white underline">
              {s.buy.viewCart}
            </Link>
          )}
        </div>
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
  const { button, done } = useAdded(state);
  const busy = pending || undefined;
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
        <button ref={button} aria-busy={busy} data-done={done || undefined} className={`btn ${quiet ? "btn-quiet" : "btn-primary"} whitespace-nowrap ${compact ? "px-3" : ""} ${buyNow ? "flex-1" : ""}`} disabled={pending} aria-label={`${s.buy.add}: ${name}`}>
          <AddLabel done={done}>{compact ? s.buy.addShort : s.buy.add}</AddLabel>
        </button>
        {buyNow && (
          <button className="btn btn-outline flex-1 whitespace-nowrap" name="buy" value="1" disabled={pending} aria-label={`${s.buy.buyNow}: ${name}`}>
            {s.buy.buyNow}
          </button>
        )}
      </div>
      {bar && (
        <div className="buybar flex items-center gap-3 lg:hidden">
          <div className="mr-auto min-w-0 whitespace-nowrap">{bar}</div>
          {confirm ? (
            <a href={`#buy-${sellerId}-${partNo}`} className="btn btn-outline px-3 tracking-normal min-[360px]:whitespace-nowrap">{s.fit.review}</a>
          ) : (
            <button className="btn btn-primary" disabled={pending} aria-busy={busy} data-done={done || undefined} aria-label={`${s.buy.add}: ${name}`}><AddLabel done={done}>{s.buy.add}</AddLabel></button>
          )}
        </div>
      )}
      <AddResult state={state} />
    </form>
  );
}
