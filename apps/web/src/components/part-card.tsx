import Link from "next/link";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR, percentOff } from "@/lib/money";
import { s } from "@/lib/strings";
import { partFitment, qtyOn, type CategoryId, type Part } from "@/server/catalog";
import type { BikeContext } from "@/server/fitment";
import { placeOf } from "@/server/catalog/list";
import { bestOffer } from "@/server/offers";
import { mrpFor } from "@/server/offers/pricelist";
import { AddToCart } from "./add-to-cart";
import { FitChip } from "./fit";
import { CategoryIcon } from "./icons";

export const maskPartNo = (no: string) => (no.length > 6 ? `${no.slice(0, 3)}…${no.slice(-3)}` : no);

/** Boodmo's listing card: picture, name, price with MRP and % off, masked part number. */
export function PartCard({ part, bike, categoryId }: { part: Part; bike: BikeContext | null; categoryId?: CategoryId }) {
  const offer = bestOffer(part);
  const mrp = SHOW_PRICES ? undefined : mrpFor(part.partNo); // the real list price; the demo prices above stay demo
  const fit = partFitment(part, bike);
  const configId = bike?.candidates[0];
  // an uncertain, wrong or unknown fit is never added from a list: the product page asks first
  const direct = fit.state === "FITS";
  return (
    <li className="card flex min-w-0 gap-3 p-3 sm:flex-col">
      <div className="grid size-20 shrink-0 place-items-center rounded-card bg-ground text-edge sm:h-32 sm:w-full" aria-hidden="true">
        <CategoryIcon id={categoryId ?? part.categoryIds[0]} className="size-10" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <Link href={`/parts/${part.slug}`} className="flex min-h-12 items-center font-semibold break-words hover:text-accent">
          <span className="line-clamp-2">{part.name}</span>
        </Link>
        <p className="text-sm text-dim">{s.part.masked} <span className="partno">{maskPartNo(part.partNo)}</span></p>
        {/* with no bike chosen the list says so once, above the grid, instead of on every card */}
        {fit.state !== "NOBIKE" && <FitChip state={fit.state} splitAttr={fit.splitAttr} />}
        {SHOW_PRICES && (
          <>
            <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
              <span className="text-lg font-bold">{formatINR(offer.price)}</span>
              {offer.mrp > offer.price && (
                <>
                  <s className="text-sm text-dim"><span className="sr-only">{s.buy.mrp} </span>{formatINR(offer.mrp)}</s>
                  <span className="rounded bg-ground px-1.5 text-sm font-semibold">{s.buy.off(percentOff(offer.price, offer.mrp))}</span>
                </>
              )}
            </p>
            <p className="text-xs text-dim">{s.demo.price}</p>
          </>
        )}
        {mrp !== undefined && (
          <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
            <span className="text-lg font-bold">{formatINR(mrp)}</span>
            <span className="text-sm text-dim">{s.buy.mrp}</span>
          </p>
        )}
        <div className={`w-full pt-1 ${SHOW_PRICES || mrp !== undefined ? "" : "mt-auto"}`}>
          {direct ? (
            <AddToCart partNo={part.partNo} sellerId={offer.sellerId} qty={qtyOn(part, configId)} name={part.name} compact />
          ) : (
            <Link href={`/parts/${part.slug}`} className="btn btn-quiet" aria-label={`${s.buy.view}: ${part.name}`}>{s.buy.view}</Link>
          )}
        </div>
      </div>
    </li>
  );
}

/** One line per part for long lists: name, number, fit, one quiet action. `place` says where it sits, when the list isn't grouped. */
export function PartRow({ part, bike, place, anyBike = false }: { part: Part; bike: BikeContext | null; place?: string; anyBike?: boolean }) {
  const offer = bestOffer(part);
  const mrp = SHOW_PRICES ? undefined : mrpFor(part.partNo);
  const fit = partFitment(part, bike);
  return (
    <li className="flex min-w-0 items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <Link href={`/parts/${part.slug}`} className="flex min-h-12 items-center font-semibold break-words hover:text-accent">
          <span className="line-clamp-2">{part.name}</span>
        </Link>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
          <span>{s.part.masked} <span className="partno">{maskPartNo(part.partNo)}</span></span>
          {place && <span>{place}</span>}
          {fit.state !== "NOBIKE" && <FitChip state={fit.state} splitAttr={fit.splitAttr} />}
        </p>
      </div>
      {SHOW_PRICES && <span className="font-bold">{formatINR(offer.price)}</span>}
      {mrp !== undefined && (
        <span className="shrink-0 text-right font-bold leading-tight">{formatINR(mrp)}<span className="block text-xs font-normal text-dim">{s.buy.mrp}</span></span>
      )}
      {/* shopping without a bike is a choice (several bikes in one order): then Add is open, and the part page still shows the fit */}
      {fit.state === "FITS" || (anyBike && fit.state === "NOBIKE") ? (
        <AddToCart partNo={part.partNo} sellerId={offer.sellerId} qty={qtyOn(part, bike?.candidates[0])} name={part.name} compact quiet />
      ) : (
        <Link href={`/parts/${part.slug}`} className="btn btn-quiet" aria-label={`${s.buy.view}: ${part.name}`}>{s.buy.view}</Link>
      )}
    </li>
  );
}

export function PartRows({ parts, bike, showPlace, categoryId, anyBike }: { parts: Part[]; bike: BikeContext | null; showPlace?: boolean; categoryId?: CategoryId; anyBike?: boolean }) {
  return (
    <ul className="card row-list px-3">
      {parts.map((p) => <PartRow key={p.partNo} part={p} bike={bike} anyBike={anyBike} place={showPlace ? placeOf(p, bike?.candidates[0], categoryId) : undefined} />)}
    </ul>
  );
}

export function PartGrid({ parts, bike, categoryId }: { parts: Part[]; bike: BikeContext | null; categoryId?: CategoryId }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {parts.map((p) => <PartCard key={p.partNo} part={p} bike={bike} categoryId={categoryId} />)}
    </ul>
  );
}
