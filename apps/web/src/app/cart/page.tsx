import type { Metadata } from "next";
import Link from "@/components/link";
import { CategoryGrid } from "@/components/category-grid";
import { Crumbs } from "@/components/crumbs";
import { OrderSummary } from "@/components/summary";
import { CartLines } from "@/features/cart/lines";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { cartLines, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { askPriceUrl } from "@/lib/shop";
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
              <CartLines max={MAX_QTY} rows={shipment.lines.map(({ part, offer, qty, fitment }) => ({
                partNo: part.partNo, sellerId: offer.sellerId, slug: part.slug, name: part.name, qty, price: offer.price,
                mrp: SHOW_PRICES ? undefined : mrpFor(part.partNo), askUrl: askPriceUrl(part),
                fit: bike && { state: fitment.state, splitAttr: fitment.splitAttr },
              }))} />
            </section>
          ))}
        </div>
        <div className="h-fit lg:sticky lg:top-[8.5rem]">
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
