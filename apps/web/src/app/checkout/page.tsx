import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { FitChip } from "@/components/fit";
import { CheckoutForm } from "@/features/checkout/form";
import { cartLines, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { bikeContext, describeBike } from "@/server/bike";
import { linesFromCart } from "@/server/orders";

export const metadata: Metadata = { title: s.checkout.title, ...PRIVATE };

export default async function Checkout() {
  const lines = linesFromCart(await cartLines(), bikeContext(await savedBike()));
  if (!lines.length) redirect("/cart");
  const bike = describeBike(await savedBike());
  return (
    <div className="shell">
      <Crumbs items={[{ label: s.nav.cart, href: "/cart" }, { label: s.checkout.title }]} />
      <h1 className="h1">{s.checkout.title}</h1>
      <p className="mt-1 mb-4 text-dim">{s.checkout.next}</p>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="order-2 min-w-0 lg:order-1">
          <CheckoutForm />
        </div>
        <section className="order-1 h-fit card p-4 lg:sticky lg:top-[8.5rem] lg:order-2" aria-labelledby="parts">
          <h2 id="parts" className="h2 mb-2">{s.checkout.parts}</h2>
          {bike && <p className="mb-1 text-sm text-dim">{s.checkout.bike}: <span className="font-semibold text-ink">{[bike.label, bike.paint].filter(Boolean).join(" · ")}</span></p>}
          <ul className="row-list">
            {lines.map((l) => (
              <li key={l.partNo} className="py-2">
                <p className="font-semibold break-words">{l.qty} × {l.name}</p>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                  <span className="partno">{l.partNo}</span>
                  {l.fit !== "NOBIKE" && <FitChip state={l.fit} />}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
