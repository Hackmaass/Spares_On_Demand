import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatINR } from "@/lib/money";
import { lastOrder } from "@/lib/session";
import { s } from "@/lib/strings";

export const metadata: Metadata = { title: s.success.title };

export default async function Success({ params }: { params: Promise<{ orderId: string }> }) {
  const order = await lastOrder();
  if (!order || order.id !== (await params).orderId) notFound();
  return (
    <div className="shell max-w-2xl pt-10 text-center">
      <CircleCheck aria-hidden="true" className="mx-auto size-16 text-accent" strokeWidth={1.5} />
      <h1 className="h1 mt-3">{s.success.title}</h1>
      <p className="mt-1 text-dim">{s.success.body}</p>
      <dl className="card row-list mt-6 px-4 text-left">
        <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-dim">{s.success.number}</dt><dd className="partno">{order.id}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-dim">{s.cart.total}</dt><dd className="font-bold">{formatINR(order.total)}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-dim">{s.success.paidBy}</dt><dd>{s.checkout.methods[order.payment]}</dd></div>
      </dl>
      <ul className="mt-4 space-y-1 text-dim">
        {order.shipments.map((sh) => <li key={sh.seller}>{s.success.shipment(sh.seller, sh.items, sh.days)}</li>)}
      </ul>
      <Link href="/categories" className="btn btn-primary mt-6">{s.success.more}</Link>
    </div>
  );
}
