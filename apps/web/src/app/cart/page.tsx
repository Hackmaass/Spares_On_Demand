import { CircleX, Minus, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { updateLine } from "@/app/actions";
import { CategoryGrid } from "@/components/category-grid";
import { Crumbs } from "@/components/crumbs";
import { FitChip } from "@/components/fit";
import { OrderSummary } from "@/components/summary";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { cartLines, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { bikeContext } from "@/server/bike";
import { MAX_QTY, priceCart } from "@/server/cart";
import { mrpFor } from "@/server/offers/pricelist";
import { CATEGORIES } from "@/server/catalog";

export const metadata: Metadata = { title: s.cart.title, ...PRIVATE };

export default async function Cart() {
  const bike = bikeContext(await savedBike());
  const cart = priceCart(await cartLines(), bike);
  // without prices there is nothing to split by seller: one list
  const groups = SHOW_PRICES ? cart.shipments : [{ sellerId: "all", sellerName: "", lines: cart.shipments.flatMap((sh) => sh.lines) }];
  if (!cart.count)
    return (
      <div className="shell">
        <Crumbs items={[{ label: s.nav.cart }]} />
        <h1 className="h1">{s.cart.title}</h1>
        <p className="mt-2 text-dim">{s.cart.empty}</p>
        <Link href="/categories" className="btn btn-primary mt-4">{s.cart.emptyAction}</Link>
        <section className="pt-10">
          <h2 className="h2 mb-3">{s.homePage.categories}</h2>
          <CategoryGrid items={CATEGORIES.map((c) => ({ id: c.id, name: c.name, href: `/c/${c.id}` }))} />
        </section>
      </div>
    );
  return (
    <div className="shell">
      <Crumbs items={[{ label: s.nav.cart }]} />
      <h1 className="h1 mb-4">{s.cart.title}</h1>
      {!bike && <p className="mb-3"><button type="button" popoverTarget="bike-sheet" className="link min-h-12 cursor-pointer">{s.cart.noBike}</button></p>}
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-4">
          {groups.map((shipment) => (
            <section key={shipment.sellerId} className="card">
              {SHOW_PRICES && <h2 className="border-b border-line px-4 py-3 text-sm font-semibold">{s.cart.shipment(shipment.sellerName)}</h2>}
              <ul className="row-list">
                {shipment.lines.map(({ part, offer, qty, total, fitment }) => {
                  const ids = (
                    <>
                      <input type="hidden" name="part" value={part.partNo} />
                      <input type="hidden" name="seller" value={offer.sellerId} />
                    </>
                  );
                  const step = (to: number, label: string, Icon: typeof Plus, disabled = false) => (
                    <form action={updateLine}>
                      {ids}
                      <input type="hidden" name="qty" value={to} />
                      <button className="btn btn-quiet w-12 px-0" aria-label={`${label}: ${part.name}`} disabled={disabled}><Icon aria-hidden="true" className="size-4" /></button>
                    </form>
                  );
                  const mrp = SHOW_PRICES ? undefined : mrpFor(part.partNo);
                  return (
                    <li key={part.partNo} className="p-4">
                      <div className="flex justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/parts/${part.slug}`} className="inline-flex min-h-12 items-center font-semibold break-words hover:text-accent">{part.name}</Link>
                          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                            <span className="partno">{part.partNo}</span>
                            {bike && <FitChip state={fitment.state} splitAttr={fitment.splitAttr} />}
                          </p>
                        </div>
                        {SHOW_PRICES && <p className="shrink-0 py-3 text-right font-bold">{formatINR(total)}</p>}
                        {mrp !== undefined && <p className="shrink-0 py-3 text-right leading-tight font-bold">{formatINR(mrp * qty)}<span className="block text-xs font-normal text-dim">{s.buy.mrp}{qty > 1 ? `, ${formatINR(mrp)} each` : ""}</span></p>}
                      </div>
                      {fitment.state === "NO" && <p className="fit fit-NO mt-2"><CircleX aria-hidden="true" className="size-3.5 shrink-0" />{s.cart.warnNo}</p>}
                      {fitment.state === "CHECK" && <p className="mt-2 text-sm text-check">{s.cart.warnCheck}</p>}
                      <div className="mt-2 flex items-center gap-1">
                        {step(qty - 1, s.buy.less, Minus, qty <= 1)}
                        <span className="w-9 text-center font-semibold" aria-label={s.buy.qty}>{qty}</span>
                        {step(qty + 1, s.buy.more, Plus, qty >= MAX_QTY)}
                        <form action={updateLine} className="ml-auto">
                          {ids}
                          <input type="hidden" name="qty" value="0" />
                          <button className="link min-h-12 cursor-pointer text-sm" aria-label={`${s.cart.remove}: ${part.name}`}>{s.cart.remove}</button>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <div className="h-fit lg:sticky lg:top-20">
          <OrderSummary cart={cart} />
          <div className="buybar mt-3 flex items-center justify-between gap-3">
            {SHOW_PRICES && (
              <p className="leading-tight lg:hidden">
                <span className="block text-sm text-dim">{s.cart.total}</span>
                <span className="text-lg font-bold">{formatINR(cart.total)}</span>
              </p>
            )}
            <Link href="/checkout" className="btn btn-primary min-w-40 flex-1 lg:w-full lg:flex-none">{s.cart.checkout}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
