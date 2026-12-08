import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PixelIcon } from "@/components/pixel-icon";
import { formatINR } from "@/lib/money";
import { lastOrder } from "@/lib/session";
import { s } from "@/lib/strings";

export const metadata: Metadata = { title: s.success.title };

export default async function Success({ params }: { params: Promise<{ orderId: string }> }) {
  const order = await lastOrder();
  if (!order || order.id !== (await params).orderId) notFound();
  return (
    <div className="shell max-w-2xl pt-10 text-center">
      <div className="mx-auto grid size-24 animate-[land_500ms_cubic-bezier(0.22,1,0.36,1)] place-items-center bg-green text-night">
        <PixelIcon name="fits" size={56} />
      </div>
      <h1 className="h1 mt-4 text-gold">{s.success.title}</h1>
      <p className="mt-2 text-dim">{s.success.body}</p>
      <dl className="frame mt-6 px-3 py-2 text-left">
        <div className="flex flex-wrap justify-between gap-2"><dt className="text-dim">{s.success.number}</dt><dd className="partno">{order.id}</dd></div>
        <div className="flex justify-between"><dt className="text-dim">{s.cart.total}</dt><dd className="font-bold">{formatINR(order.total)}</dd></div>
        <div className="flex justify-between"><dt className="text-dim">{s.success.paidBy}</dt><dd>{s.checkout.methods[order.payment]}</dd></div>
      </dl>
      <ul className="mt-4 space-y-1">
        {order.shipments.map((sh) => <li key={sh.seller}>{s.success.shipment(sh.seller, sh.items, sh.days)}</li>)}
      </ul>
      <Link href="/categories" className="btn btn-gold mt-6">{s.success.more}</Link>
    </div>
  );
}
