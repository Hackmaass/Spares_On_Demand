import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import type { PricedCart } from "@/server/cart";

export function OrderSummary({ cart }: { cart: PricedCart }) {
  if (!SHOW_PRICES)
    return (
      <section className="card p-4">
        <h2 className="h2 mb-2">{s.cart.requestSummary}</h2>
        <p className="flex justify-between"><span className="text-dim">{s.cart.items}</span><span className="font-bold">{cart.count}</span></p>
        <p className="mt-2 text-sm text-dim">{s.request.summary}</p>
      </section>
    );
  return (
    <section className="card p-4">
      <h2 className="h2 mb-3">{s.cart.summary}</h2>
      <dl className="space-y-2">
        <div className="flex justify-between"><dt className="text-dim">{s.cart.items} ({cart.count})</dt><dd>{formatINR(cart.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-dim">{s.cart.delivery}</dt><dd>{cart.delivery ? formatINR(cart.delivery) : s.cart.free}</dd></div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><dt>{s.cart.total}</dt><dd>{formatINR(cart.total)}</dd></div>
      </dl>
      {cart.saved > 0 && <p className="mt-2 font-semibold">{s.cart.saved(formatINR(cart.saved))}</p>}
      <p className="mt-1 text-sm text-dim">{s.buy.taxes}. {s.demo.price}.</p>
    </section>
  );
}
