import type { Metadata } from "next";
import Link from "next/link";
import { updateLine } from "@/app/actions";
import { FitChip } from "@/components/fit";
import { PixelIcon } from "@/components/pixel-icon";
import { OrderSummary } from "@/components/summary";
import { formatINR } from "@/lib/money";
import { cartLines, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext } from "@/server/bike";
import { MAX_QTY, priceCart } from "@/server/cart";

export const metadata: Metadata = { title: s.cart.title };

export default async function Cart() {
  const cart = priceCart(await cartLines(), bikeContext(await savedBike()));
  if (!cart.count)
    return (
      <div className="shell pt-6">
        <h1 className="h1">{s.cart.title}</h1>
        <p className="mt-3 text-dim">{s.cart.empty}</p>
        <Link href="/categories" className="btn btn-gold mt-4">{s.cart.emptyAction}</Link>
      </div>
    );
  return (
    <div className="shell pt-6">
      <h1 className="h1 mb-5">{s.cart.title}</h1>
      <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-8">
          {cart.shipments.map((shipment) => (
            <section key={shipment.sellerId}>
              <h2 className="border-b-2 border-line pb-2 font-bold">{s.cart.shipment(shipment.sellerName)}</h2>
              <ul className="row-list">
                {shipment.lines.map(({ part, offer, qty, total, fitment }) => {
                  const ids = (
                    <>
                      <input type="hidden" name="part" value={part.partNo} />
                      <input type="hidden" name="seller" value={offer.sellerId} />
                    </>
                  );
                  const step = (to: number, label: string, icon: "minus" | "plus", disabled = false) => (
                    <form action={updateLine}>
                      {ids}
                      <input type="hidden" name="qty" value={to} />
                      <button className="btn btn-quiet w-12 px-0" aria-label={`${label}: ${part.name}`} disabled={disabled}><PixelIcon name={icon} size={14} /></button>
                    </form>
                  );
                  return (
                    <li key={part.partNo} className="py-4">
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/parts/${part.slug}`} className="inline-flex min-h-12 items-center font-semibold break-words hover:text-cyan">{part.name}</Link>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                            <span className="partno">{part.partNo}</span>
                            <FitChip state={fitment.state} />
                          </p>
                        </div>
                        <p className="shrink-0 text-right text-lg font-bold">{formatINR(total)}</p>
                      </div>
                      {fitment.state === "NO" && <p className="mt-2 text-sm text-red">{s.cart.warnNo}</p>}
                      {fitment.state === "CHECK" && <p className="mt-2 text-sm text-orange"><Link href="/garage" className="underline">{s.cart.warnCheck}</Link></p>}
                      <div className="mt-2 flex items-center gap-2">
                        {step(qty - 1, s.cart.less, "minus", qty <= 1)}
                        <span className="w-8 text-center font-bold" aria-label={s.buy.qty}>{qty}</span>
                        {step(qty + 1, s.cart.more, "plus", qty >= MAX_QTY)}
                        <form action={updateLine} className="ml-auto">
                          {ids}
                          <input type="hidden" name="qty" value="0" />
                          <button className="link min-h-12 cursor-pointer" aria-label={`${s.cart.remove}: ${part.name}`}>{s.cart.remove}</button>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <div className="h-fit lg:sticky lg:top-24">
          <OrderSummary cart={cart} />
          <div className="buybar mt-3 flex items-center justify-between gap-3">
            <p className="leading-tight lg:hidden">
              <span className="block text-sm text-dim">{s.cart.total}</span>
              <span className="text-lg font-bold">{formatINR(cart.total)}</span>
            </p>
            <Link href="/checkout" className="btn btn-gold min-w-40 lg:w-full">{s.cart.checkout}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
