import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { CopyButton } from "@/components/copy-button";
import { FitChip, PaintChoices } from "@/components/fit";
import { PartList } from "@/components/part-row";
import { PixelIcon } from "@/components/pixel-icon";
import { DrawingThumb } from "@/features/diagram/thumb";
import { formatINR, percentOff } from "@/lib/money";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, colourName, COLOURS, GT650 } from "@/server/bike";
import {
  alsoNeeded, categoryById, figureById, fitsColoursLabel, notesFor, partBySlug, partFitment, sameRoleParts, sourceRef,
} from "@/server/catalog";
import { offersFor } from "@/server/offers";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const part = partBySlug((await params).slug);
  return { title: part ? `${part.name} ${part.partNo} for ${GT650.model}` : s.notFound.title };
}

export default async function PartPage({ params }: Props) {
  const part = partBySlug((await params).slug);
  if (!part) notFound();
  const saved = await savedBike();
  const bike = bikeContext(saved);
  const fit = partFitment(part, bike);
  const [best, ...others] = offersFor(part);
  const category = categoryById(part.categoryId)!;
  const notes = notesFor(part.partNo);
  const paints = fitsColoursLabel(part);
  const extras = alsoNeeded(part);
  const right = fit.state === "NO" && bike ? sameRoleParts(part, bike) : [];
  const place = part.occurrences[0];
  const figure = figureById(place.figureId)!;

  const headline =
    fit.state === "FITS" ? (saved?.colourId ? s.fit.fitsWith(colourName(saved.colourId)) : s.fit.fits)
    : fit.state === "NO" ? s.fit.no
    : fit.state === "CHECK" ? s.fit.check
    : s.fit.nobike;

  const bookNotes = [
    ...notes.supersededBy.map((to) => s.part.superseded(part.partNo, to)),
    ...notes.replaces.map((from) => s.part.superseded(from, part.partNo)),
    ...notes.alternates.map((other) => s.part.alternate(part.partNo, other)),
  ];

  return (
    <div className="shell pt-2">
      <nav aria-label="Breadcrumb" className="text-sm text-dim">
        <Link href="/categories" className="link inline-flex min-h-12 items-center">{s.list.allCategories}</Link>
        {" / "}
        <Link href={`/c/${category.id}`} className="link inline-flex min-h-12 items-center">{category.name}</Link>
      </nav>

      {/* fitment first, before the price */}
      <section aria-label={s.part.compatibility} className={`fit fit-${fit.state} !flex w-full flex-col !items-start gap-2 !px-3 !py-2 !text-base`}>
        <p className="flex items-center gap-3 text-xl font-bold text-balance md:text-2xl">
          <PixelIcon name={fit.state === "FITS" ? "fits" : fit.state === "NO" ? "no" : fit.state === "CHECK" ? "check" : "bike"} size={28} className="shrink-0" />
          {headline}
        </p>
        {paints && <p className="text-ink">{s.fit.onlyFor(paints)}</p>}
        {fit.state === "CHECK" && <div className="text-ink"><PaintChoices /></div>}
        {fit.state === "NOBIKE" && <Link href="/garage" className="link inline-flex min-h-12 items-center">{s.fit.addBike}</Link>}
        {fit.state === "NO" && right.length > 0 && <a href="#right" className="link inline-flex min-h-12 items-center">{s.fit.seeRight}</a>}
      </section>

      <div className="mt-6 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="min-w-0">
          <h1 className="text-3xl leading-tight font-bold text-balance break-words md:text-4xl">{part.name}</h1>
          <p className="mt-2 text-sm break-words text-dim">{s.part.printed}: {part.catalogueName}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-dim">{s.part.number}</span>
            <span className="partno text-2xl select-all">{part.partNo}</span>
            <CopyButton value={part.partNo} />
          </div>
          {bookNotes.length > 0 && (
            <div className="frame mt-4 px-2 py-1">
              <p className="font-semibold">{s.part.bookSays}</p>
              <ul>{bookNotes.map((n) => <li key={n}>{n}</li>)}</ul>
              <p className="mt-1 text-sm text-orange">{s.part.unconfirmed}</p>
            </div>
          )}
        </div>

        <section aria-label={s.buy.add} className="frame h-fit px-3 py-2 lg:row-span-2">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-4xl font-bold">{formatINR(best.price)}</span>
            {best.mrp > best.price && (
              <>
                <span className="text-dim">{s.buy.mrp} <s>{formatINR(best.mrp)}</s></span>
                <span className="font-semibold text-green">{s.buy.off(percentOff(best.price, best.mrp))}</span>
              </>
            )}
          </p>
          <p className="text-sm text-dim">{s.buy.taxes}. {s.demo.price}.</p>
          <p className="mt-3 font-semibold">{s.buy.dispatch(best.dispatchDays)}</p>
          <p className="text-dim">{s.buy.soldBy(best.sellerName)}</p>
          <p className="mt-3 mb-2 text-sm">{s.buy.perBike(part.qty)}</p>
          <AddToCart partNo={part.partNo} sellerId={best.sellerId} qty={part.qty} name={part.name} withQty
            bar={
              <>
                <span className="block text-lg leading-tight font-bold">{formatINR(best.price)}</span>
                <FitChip state={fit.state} />
              </>
            } />
          {others.length > 0 && (
            <div className="mt-5 border-t-2 border-line pt-3">
              <h2 className="font-semibold">{s.buy.otherSellers}</h2>
              <ul className="row-list">
                {others.map((o) => (
                  <li key={o.sellerId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>
                      <span className="block text-lg font-bold">{formatINR(o.price)}</span>
                      <span className="text-sm text-dim">{o.sellerName}. {s.buy.dispatch(o.dispatchDays)}</span>
                    </span>
                    <AddToCart partNo={part.partNo} sellerId={o.sellerId} qty={part.qty} name={`${part.name}, ${o.sellerName}`} compact />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="min-w-0">
          <h2 className="h2 mb-3">{s.part.where}</h2>
          <DrawingThumb figure={figure} keyNo={place.key} />
          <ul className="row-list mt-3">
            {part.occurrences.map((o) => (
              <li key={`${o.figureId}-${o.key}`}>
                <Link href={`/bike/${GT650.id}/diagrams/${o.figureId}?h=${o.key}`} className="flex min-h-12 flex-wrap items-center justify-between gap-2 hover:text-cyan">
                  <span className="font-semibold">{figureById(o.figureId)!.title}, {s.part.key(o.key)}</span>
                  <span className="link">{s.part.viewDrawing}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {right.length > 0 && (
        <section id="right" className="pt-12">
          <h2 className="h2 mb-2">{s.fit.seeRight}</h2>
          <PartList parts={right} bike={bike} />
        </section>
      )}

      {extras.length > 0 && (
        <section className="pt-12">
          <h2 className="h2 mb-2">{s.part.alsoNeeded}</h2>
          <PartList parts={extras} bike={bike} />
        </section>
      )}

      <section className="pt-12">
        <h2 className="h2 mb-3">{s.part.compatibility}</h2>
        <table className="w-full max-w-xl border-y-2 border-line text-left">
          <thead>
            <tr className="text-sm text-dim">
              <th scope="col" className="py-2 pr-3 font-semibold">{s.part.bike}</th>
              <th scope="col" className="py-2 font-semibold">{s.part.paint}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t-2 border-line align-top">
              <td className="py-2 pr-3">
                {GT650.label}
                {saved && fit.state === "FITS" && <span className="ml-2"><FitChip state="FITS" /></span>}
              </td>
              <td className="py-2">{paints ?? `${s.part.all} (${COLOURS.length})`}</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-sm text-dim">{s.part.source(sourceRef)}</p>
      </section>
    </div>
  );
}
