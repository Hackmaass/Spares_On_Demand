import { CircleCheck, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { siteOrigin } from "@/lib/site";
import { deviceId } from "@/lib/session";
import { customerWhatsAppUrl } from "@/server/orders";
import { orderForCustomer } from "@/server/orders/store";

export const metadata: Metadata = { title: s.success.title, ...PRIVATE };

export default async function Success({ params }: { params: Promise<{ orderId: string }> }) {
  const device = await deviceId();
  const order = device && (await orderForCustomer((await params).orderId, device));
  if (!order) notFound();
  const number = process.env.ORDER_WHATSAPP;
  // the client opens this link from WhatsApp, so it points at the admin page (behind their login)
  const whatsapp = number && customerWhatsAppUrl(number, { number: order.number, name: order.name, bike: order.bike, lines: order.lines, link: `${await siteOrigin()}/admin/orders/${order.id}` });
  return (
    <div className="shell max-w-2xl pt-10 text-center">
      <CircleCheck aria-hidden="true" className="mx-auto size-16 text-accent" strokeWidth={1.5} />
      <h1 className="h1 mt-3">{s.success.title}</h1>
      <p className="mt-1 text-dim">{s.success.body}</p>
      <dl className="card row-list mt-6 px-4 text-left">
        <div className="flex flex-wrap justify-between gap-2 py-3"><dt className="text-dim">{s.success.number}</dt><dd className="partno">{order.number}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-dim">{s.success.status}</dt><dd>{s.success.statusNew}</dd></div>
      </dl>
      <ul className="card row-list mt-4 px-4 text-left">
        {order.lines.map((l) => <li key={l.partNo} className="py-2"><span className="font-semibold">{l.qty} × {l.name}</span> <span className="partno text-sm text-dim">{l.partNo}</span></li>)}
      </ul>
      {whatsapp && (
        <div className="mt-6">
          <a href={whatsapp} className="btn btn-primary w-full sm:w-auto sm:min-w-64"><MessageCircle aria-hidden="true" className="size-5" />{s.success.whatsapp}</a>
          <p className="mt-2 text-sm text-dim">{s.success.whatsappHint}</p>
        </div>
      )}
      <p className="mt-6 flex flex-wrap justify-center gap-x-6">
        <Link href="/account/orders" className="link inline-flex min-h-12 items-center">{s.success.myOrders}</Link>
        <Link href="/categories" className="link inline-flex min-h-12 items-center">{s.success.more}</Link>
      </p>
    </div>
  );
}
