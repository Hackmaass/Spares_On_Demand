import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signInWithGoogle } from "@/app/actions";
import { Crumbs } from "@/components/crumbs";
import { FitChip } from "@/components/fit";
import { CheckoutForm } from "@/features/checkout/form";
import { cartLines, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { currentUser } from "@/lib/user";
import { bikeContext } from "@/server/bike";
import { linesFromCart } from "@/server/orders";
import { lastAddress } from "@/server/orders/store";

export const metadata: Metadata = { title: s.checkout.title };

export default async function Checkout() {
  const lines = linesFromCart(await cartLines(), bikeContext(await savedBike()));
  if (!lines.length) redirect("/cart");
  const user = await currentUser();
  const before = user ? await lastAddress(user.email) : null;
  const start: Record<string, string> = user ? { name: before?.name ?? user.name, phone: before?.phone ?? "", pincode: before?.pincode ?? "", city: before?.city ?? "", line1: before?.line1 ?? "", state: before?.state ?? "" } : {};
  return (
    <div className="shell">
      <Crumbs items={[{ label: s.nav.cart, href: "/cart" }, { label: s.checkout.title }]} />
      <h1 className="h1">{s.checkout.title}</h1>
      <p className="mt-1 mb-4 text-dim">{s.checkout.next}</p>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="order-2 min-w-0 lg:order-1">
          {user ? (
            <CheckoutForm initial={start} />
          ) : (
            <section className="card p-4">
              <h2 className="h2">{s.checkout.signInTitle}</h2>
              <p className="mt-1 mb-3 text-dim">{s.checkout.signInBody}</p>
              <form action={signInWithGoogle}><input type="hidden" name="next" value="/checkout" /><button className="btn btn-primary w-full sm:w-auto sm:min-w-64">{s.checkout.google}</button></form>
            </section>
          )}
        </div>
        <section className="order-1 h-fit card p-4 lg:sticky lg:top-20 lg:order-2" aria-labelledby="parts">
          <h2 id="parts" className="h2 mb-2">{s.checkout.parts}</h2>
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
