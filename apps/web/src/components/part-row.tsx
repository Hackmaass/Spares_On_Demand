import Link from "next/link";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import { partFitment, type Part } from "@/server/catalog";
import type { BikeContext } from "@/server/fitment";
import { bestOffer } from "@/server/offers";
import { AddToCart } from "./add-to-cart";
import { FitChip } from "./fit";
import { PixelIcon } from "./pixel-icon";

/** One line of the parts counter. Rows, not cards: there are no product photos yet and numbers must scan. */
export function PartRow({ part, bike }: { part: Part; bike: BikeContext | null }) {
  const offer = bestOffer(part);
  const { state } = partFitment(part, bike);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
      <span className="hidden text-dim sm:block">
        <PixelIcon name={part.categoryId} size={36} />
      </span>
      <div className="min-w-0 flex-1 basis-56">
        <Link href={`/parts/${part.slug}`} className="inline-flex min-h-12 items-center text-lg font-semibold break-words hover:text-cyan">
          {part.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="partno text-dim">{part.partNo}</span>
          <FitChip state={state} />
        </div>
      </div>
      <div className="flex flex-1 items-center justify-between gap-4 sm:flex-none">
        <div className="sm:min-w-28 sm:text-right">
          <p className="text-xl font-bold">{formatINR(offer.price)}</p>
          <p className="text-sm text-dim">{s.demo.price}</p>
        </div>
        <AddToCart partNo={part.partNo} sellerId={offer.sellerId} qty={part.qty} name={part.name} compact />
      </div>
    </li>
  );
}

export function PartList({ parts, bike }: { parts: Part[]; bike: BikeContext | null }) {
  return (
    <ul className="row-list">
      {parts.map((p) => (
        <PartRow key={p.partNo} part={p} bike={bike} />
      ))}
    </ul>
  );
}
