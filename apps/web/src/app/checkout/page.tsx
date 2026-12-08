import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { OrderSummary } from "@/components/summary";
import { CheckoutForm } from "@/features/checkout/form";
import { cartLines } from "@/lib/session";
import { s } from "@/lib/strings";
import { priceCart } from "@/server/cart";

export const metadata: Metadata = { title: s.checkout.title };

export default async function Checkout() {
  const cart = priceCart(await cartLines(), null);
  if (!cart.count) redirect("/cart");
  return (
    <div className="shell">
      <Crumbs items={[{ label: s.nav.cart, href: "/cart" }, { label: s.checkout.title }]} />
      <h1 className="h1">{s.checkout.title}</h1>
      <p className="mt-2 mb-4 rounded-card bg-check-tint p-3 text-check">{s.checkout.demo}</p>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <div className="order-2 min-w-0 lg:order-1"><CheckoutForm /></div>
        <div className="order-1 h-fit lg:sticky lg:top-20 lg:order-2"><OrderSummary cart={cart} /></div>
      </div>
    </div>
  );
}
