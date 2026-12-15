import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { SignInCard } from "@/components/sign-in-card";
import { formatIST } from "@/lib/time";
import { s } from "@/lib/strings";
import { currentUser } from "@/lib/user";
import { ordersFor } from "@/server/orders/store";

export const metadata: Metadata = { title: s.account.title };

export default async function MyOrders() {
  const user = await currentUser();
  const orders = user ? await ordersFor(user.email) : [];
  return (
    <div className="shell max-w-3xl">
      <Crumbs items={[{ label: s.account.title }]} />
      <h1 className="h1 mb-4">{s.account.title}</h1>
      {!user ? (
        <SignInCard title={s.account.signIn} next="/account/orders" />
      ) : !orders.length ? (
        <>
          <p className="text-dim">{s.account.empty}</p>
          <Link href="/categories" className="btn btn-primary mt-4">{s.cart.emptyAction}</Link>
        </>
      ) : (
        <ul className="card row-list">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4 hover:bg-ground">
                <span className="min-w-0">
                  <span className="partno block font-semibold">{o.number}</span>
                  <span className="block text-sm text-dim">{formatIST(o.createdAt)} · {o.count} {o.count === 1 ? "part" : "parts"}</span>
                </span>
                <span className="font-semibold">{s.account.status[o.status]}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
