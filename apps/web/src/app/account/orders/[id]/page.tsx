import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cancelOrder, reorder } from "@/app/actions";
import { Crumbs } from "@/components/crumbs";
import { FitChip } from "@/components/fit";
import { SignInCard } from "@/components/sign-in-card";
import { formatQuote } from "@/lib/money";
import { s } from "@/lib/strings";
import { formatIST } from "@/lib/time";
import { currentUser } from "@/lib/user";
import { orderForCustomer } from "@/server/orders/store";

export const metadata: Metadata = { title: s.account.title };

export default async function MyOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  if (!user) return <div className="shell max-w-3xl"><SignInCard title={s.account.signIn} next={`/account/orders/${id}`} /></div>;
  const order = await orderForCustomer(id, user.email);
  if (!order) notFound();
  const row = "grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 py-3";
  return (
    <div className="shell max-w-3xl">
      <Crumbs items={[{ label: s.account.title, href: "/account/orders" }, { label: order.number }]} />
      <h1 className="h1 partno">{order.number}</h1>
      <dl className="card row-list mt-3 px-4">
        <div className={row}><dt className="text-dim">{s.success.status}</dt><dd className="text-right font-semibold">{s.account.status[order.status]}</dd></div>
        <div className={row}><dt className="text-dim">{s.account.sent}</dt><dd className="text-right">{formatIST(order.createdAt)}</dd></div>
        {order.quotePaise !== null && <div className={row}><dt className="text-dim">{s.account.quote}</dt><dd className="text-right text-lg font-bold">{formatQuote(order.quotePaise)}</dd></div>}
        {order.clientNote && <div className={row}><dt className="text-dim">{s.account.quoteNote}</dt><dd className="text-right break-words">{order.clientNote}</dd></div>}
      </dl>
      <section className="card mt-4 p-4" aria-labelledby="parts">
        <h2 id="parts" className="h2 mb-2">{s.account.parts}</h2>
        <ul className="row-list">
          {order.lines.map((l) => (
            <li key={l.partNo} className="py-2">
              <p className="font-semibold break-words">{l.qty} × {l.name}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim"><span className="partno">{l.partNo}</span>{l.fit !== "NOBIKE" && <FitChip state={l.fit} />}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card mt-4 space-y-1 p-4">
        <h2 className="h2">{s.account.delivery}</h2>
        <p>{order.name}</p>
        <p className="break-words">{order.address.line1}, {order.address.city}, {order.address.state} {order.address.pincode}</p>
        {order.note && <p className="pt-2 text-sm text-dim"><span className="font-semibold">{s.account.yourNote}:</span> {order.note}</p>}
      </section>
      <div className="mt-4 flex flex-wrap gap-3">
        <form action={reorder}><input type="hidden" name="order" value={order.id} /><button className="btn btn-primary">{s.account.reorder}</button></form>
        {order.status === "new" && (
          <form action={cancelOrder}><input type="hidden" name="order" value={order.id} /><button className="btn btn-outline">{s.account.cancel}</button></form>
        )}
      </div>
    </div>
  );
}
