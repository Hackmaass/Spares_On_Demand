import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { Basket } from "@/features/kit/basket";
import { savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { bikeContext, bikeLabel, configById } from "@/server/bike";
import { partFitment, qtyOn, serviceBasket } from "@/server/catalog";
import { bestOffer } from "@/server/offers";

export const metadata: Metadata = { title: s.kit.title, ...PRIVATE };

export default async function ServiceKit({ params }: { params: Promise<{ configId: string }> }) {
  const config = configById((await params).configId);
  if (!config) notFound();
  const saved = await savedBike();
  const bike = bikeContext(saved);
  const lines = serviceBasket(config.id).map((p) => {
    const offer = bestOffer(p);
    return { item: `${p.partNo}|${offer.sellerId}`, name: p.name, partNo: p.partNo, slug: p.slug, qty: qtyOn(p, config.id), price: offer.price, state: partFitment(p, bike).state };
  });
  return (
    <div className="shell max-w-3xl">
      <Crumbs items={[{ label: bikeLabel(config), href: `/bike/${config.id}` }, { label: s.kit.title }]} />
      <h1 className="h1">{s.kit.title}: {bikeLabel(config)}</h1>
      <p className="mt-1 mb-4 text-dim">{lines.length ? s.kit.body : s.kit.none}</p>
      {lines.length > 0 && <Basket lines={lines} />}
    </div>
  );
}
