import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Basket } from "@/features/kit/basket";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, GT650 } from "@/server/bike";
import { partFitment, SERVICE_BASKET } from "@/server/catalog";
import { bestOffer } from "@/server/offers";

export const metadata: Metadata = { title: s.kit.title };

export default async function ServiceKit({ params }: { params: Promise<{ configId: string }> }) {
  if ((await params).configId !== GT650.id) notFound();
  const bike = bikeContext(await savedBike());
  const lines = SERVICE_BASKET.map((p) => {
    const offer = bestOffer(p);
    return { item: `${p.partNo}|${offer.sellerId}`, name: p.name, partNo: p.partNo, slug: p.slug, qty: p.qty, price: offer.price, state: partFitment(p, bike).state };
  });
  return (
    <div className="shell max-w-3xl pt-6">
      <h1 className="h1">{s.kit.title}</h1>
      <p className="mt-2 mb-5 text-dim">{s.kit.body}</p>
      <Basket lines={lines} />
    </div>
  );
}
