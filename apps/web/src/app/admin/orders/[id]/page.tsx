import { MessageCircle, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { setOrderStatus } from "@/app/actions";
import { CopyButton } from "@/components/copy-button";
import { FitChip } from "@/components/fit";
import { QuoteForm } from "@/features/admin/quote-form";
import { s } from "@/lib/strings";
import { requireAdmin } from "@/lib/user";
import { formatIST } from "@/lib/time";
import { canMove, clientWhatsAppUrl, ORDER_STATUSES } from "@/server/orders";
import { orderById } from "@/server/orders/store";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  // not only the layout: Next skips a layout the client claims to have already loaded
  await requireAdmin();
  const order = await orderById((await params).id);
  if (!order) notFound();
  const address = `${order.address.line1}, ${order.address.city}, ${order.address.state} ${order.address.pincode}`;
  return (
    <div className="shell max-w-3xl space-y-4 pt-4">
      <div>
        <h1 className="h1 partno">{order.number}</h1>
        <p className="font-semibold">{s.account.status[order.status]} · <span className="font-normal text-dim">{formatIST(order.createdAt)}</span></p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:${order.phone}`} className="btn btn-primary"><Phone aria-hidden="true" className="size-5" />{s.admin.call}</a>
        <a href={clientWhatsAppUrl(order.phone, order.name, order.number)} className="btn btn-outline"><MessageCircle aria-hidden="true" className="size-5" />{s.admin.whatsapp}</a>
      </div>
      <section className="card space-y-1 p-4" aria-labelledby="customer">
        <h2 id="customer" className="h2">{s.admin.customer}</h2>
        <p className="font-semibold break-words">{order.name}</p>
        <p>{order.phone}</p>
        <p className="break-words text-dim">{order.email}</p>
        <p className="flex flex-wrap items-center gap-2 pt-2"><span className="min-w-0 break-words">{address}</span><CopyButton value={address} /></p>
        {order.bike && <p className="pt-2 text-sm"><span className="font-semibold">{s.admin.bike}:</span> {order.bike}</p>}
        {order.note && <p className="text-sm"><span className="font-semibold">{s.admin.note}:</span> {order.note}</p>}
      </section>
      <section className="card p-4" aria-labelledby="parts">
        <h2 id="parts" className="h2 mb-2">{s.admin.parts}</h2>
        <ul className="row-list">
          {order.lines.map((l) => (
            <li key={l.partNo} className="py-2">
              <p className="font-semibold break-words">{l.qty} × {l.name}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim"><span className="partno">{l.partNo}</span>{l.fit !== "NOBIKE" && <FitChip state={l.fit} />}</p>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="move">
        <h2 id="move" className="h2 mb-2">{s.admin.move}</h2>
        <div className="flex flex-wrap gap-2">
          {ORDER_STATUSES.filter((to) => canMove(order.status, to, "client")).map((to) => (
            <form key={to} action={setOrderStatus}>
              <input type="hidden" name="order" value={order.id} />
              <input type="hidden" name="to" value={to} />
              <button className="btn btn-outline">{s.account.status[to]}</button>
            </form>
          ))}
        </div>
      </section>
      <QuoteForm orderId={order.id} rupees={order.quotePaise === null ? null : order.quotePaise / 100} message={order.clientNote ?? ""} />
    </div>
  );
}
