import { MessageCircle, ReceiptText, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveBike, setPincode } from "@/app/actions";
import { AddToCart } from "@/components/add-to-cart";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { FIT_ICON, FitChip } from "@/components/fit";
import { PartGrid } from "@/components/part-card";
import { PaintForm } from "@/features/bike/paint-form";
import { DrawingThumb } from "@/features/diagram/thumb";
import { SHOW_PRICES } from "@/lib/flags";
import { mrpFor } from "@/server/offers/pricelist";
import { formatINR, percentOff } from "@/lib/money";
import { askPriceUrl } from "@/lib/shop";
import { PriceTag } from "@/components/price";
import { jsonLd, SITE_URL } from "@/lib/seo";
import { savedBike, savedPincode } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, bikeLabel, configById, describeBike } from "@/server/bike";
import {
  alsoNeeded, categoryById, configIdsOf, figureById, notesFor, occurrencesOn, paintsFor, paintsOf, partBySlug,
  partFitment, qtyOn, sameRoleParts, sectionLabel, sourceRef,
} from "@/server/catalog";
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE, offersFor } from "@/server/offers";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const part = partBySlug((await params).slug);
  if (!part) return { title: s.notFound.title };
  const labels = configIdsOf(part).map((id) => bikeLabel(configById(id)!));
  const bikes = labels.length > 3 ? `${labels.slice(0, 3).join(", ")} and ${labels.length - 3} more` : labels.join(", ");
  return { title: `${part.name} ${part.partNo}`, description: s.seo.part(part.name, part.partNo, bikes) };
}

export default async function PartPage({ params }: Props) {
  const part = partBySlug((await params).slug);
  if (!part) notFound();
  const [saved, pin] = await Promise.all([savedBike(), savedPincode()]);
  const bike = describeBike(saved);
  const ctx = bikeContext(saved);
  const fit = partFitment(part, ctx);
  const offers = offersFor(part);
  const mrp = SHOW_PRICES ? undefined : mrpFor(part.partNo); // the real list price (paise), only for an exact, checked match
  const category = categoryById(part.categoryIds[0])!;
  const notes = notesFor(part.partNo);
  const onBike = bike ? occurrencesOn(part, bike.configId) : [];
  // what to illustrate: the saved bike when its book lists the part, else the first book that does
  const shownConfig = onBike.length ? bike!.configId : configIdsOf(part)[0];
  const places = occurrencesOn(part, shownConfig);
  const figure = figureById(shownConfig, places[0].figureId)!;
  const remarks = [...new Set(onBike.flatMap((o) => (o.remarks ? [o.remarks] : [])))];
  const bikePaints = bike ? paintsOf(part, bike.configId) : null;
  const versions = bike && ctx && (fit.state === "NO" || fit.state === "CHECK") ? sameRoleParts(part, bike.configId, ctx) : [];
  const extras = alsoNeeded(part, shownConfig);
  const confirm = fit.state === "NO" ? s.fit.confirmNo : fit.state === "CHECK" ? s.fit.confirmCheck : undefined;
  const qty = qtyOn(part, onBike.length ? bike!.configId : undefined);

  const headline =
    fit.state === "FITS" ? s.fit.fits(bike!.label)
    : fit.state === "NO" ? s.fit.no(bike!.label)
    : fit.state === "CHECK" ? (fit.splitAttr === "colour" ? s.fit.colour : fit.splitAttr === "version" ? s.fit.version : s.fit.other)
    : s.fit.nobike;
  const FitIcon = FIT_ICON[fit.state];

  const bookNotes = [
    ...notes.supersededBy.map((to) => s.part.superseded(part.partNo, to)),
    ...notes.replaces.map((from) => s.part.superseded(from, part.partNo)),
    ...notes.alternates.map((other) => s.part.alternate(part.partNo, other)),
  ];

  // no Offer: there are no real prices yet, and made-up ones would be an invented claim
  const structured = [
    { "@context": "https://schema.org", "@type": "Product", name: part.name, sku: part.partNo, mpn: part.partNo, category: category.name, url: `${SITE_URL}/parts/${part.slug}` },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: category.name, item: `${SITE_URL}/c/${category.id}` },
        { "@type": "ListItem", position: 2, name: part.name },
      ],
    },
  ];

  return (
    <div className="shell">
      {structured.map((d) => <script key={d["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
      <Crumbs items={[{ label: category.name, href: `/c/${category.id}` }, { label: part.name }]} />

      {/* one reading order for both: what it is and whether it fits, the way to buy it, where it sits. On desktop the buying box
          is its own column that stays in view, so the two columns never leave holes in each other */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-6">
        <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-1">
          <section className="card p-4">
            <h1 className="h1">{part.name}</h1>
            <p className="mt-1 text-sm break-words text-dim">{s.part.printed}: {part.catalogueName}</p>
            <div className="mt-3 flex items-center justify-between gap-3 border-y border-line py-2">
              <dl className="min-w-0">
                <dt className="text-xs text-dim">{s.part.number}</dt>
                <dd className="partno text-xl leading-tight font-semibold select-all">{part.partNo}</dd>
              </dl>
              <CopyButton value={part.partNo} />
            </div>

            {/* fitment before the price */}
            <div data-fit={fit.state} className={`fit-${fit.state} mt-3 space-y-2 rounded-card p-3`}>
              <p className="flex items-start gap-2 font-semibold">
                <FitIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                <span>{headline}</span>
              </p>
              {bikePaints && <p className="text-sm">{s.fit.onlyFor(bikePaints.map((p) => p.name).join(", "))}</p>}
              {remarks.map((r) => <p key={r} className="text-sm">{s.fit.bookRemark}: {r}</p>)}
              {bike && bikePaints && fit.state !== "FITS" && (
                <div className={fit.state === "NO" ? "text-white" : "text-ink"}><PaintForm id="part-paint" configId={bike.configId} paints={paintsFor(bike.configId)} selected={bike.colourId} /></div>
              )}
              {versions.length > 0 && <a href="#versions" className="link inline-flex min-h-12 items-center text-sm">{fit.state === "NO" ? s.fit.seeRight : s.fit.compare}</a>}
            </div>
            {/* already checked against the saved bike: then the only thing left to offer is another bike */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              <button type="button" popoverTarget="bike-sheet" className={`btn ${bike ? "btn-quiet" : "btn-outline w-full"}`}>{bike ? s.bike.change : s.fit.checkButton}</button>
              <Link href={`/bike/${shownConfig}/diagrams/${places[0].figureId}?h=${places[0].key}`} className="link inline-flex min-h-12 items-center text-sm break-words">
                {s.part.section(sectionLabel(shownConfig, places[0].figureId))}
              </Link>
            </div>

            {bookNotes.length > 0 && (
              <div className="mt-3 rounded-card bg-check-tint p-3 text-sm text-check">
                <p className="font-semibold">{s.part.bookSays}</p>
                <ul>{bookNotes.map((n) => <li key={n}>{n}</li>)}</ul>
                <p className="mt-1">{s.part.unconfirmed}</p>
              </div>
            )}
          </section>

          {SHOW_PRICES && (
            <section className="card p-4">
              <form action={setPincode} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <label htmlFor="pincode" className="mb-1 block text-sm font-semibold">{s.buy.deliverTo}</label>
                  <input id="pincode" name="pincode" key={pin ?? ""} defaultValue={pin ?? ""} inputMode="numeric" autoComplete="postal-code" maxLength={6} pattern="[1-9][0-9]{5}" title={s.buy.badPincode} placeholder={s.buy.pincode} className="field" />
                </div>
                <button className="btn btn-outline">{s.buy.apply}</button>
              </form>
              {pin && <p className="mt-2 text-sm">{s.buy.deliveryTo(pin, offers[0].dispatchDays)}</p>}
              <ul className="mt-3 space-y-2 text-sm text-dim">
                <li className="flex gap-2"><Truck aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.5} />{s.buy.deliveryTerms(formatINR(DELIVERY_FEE), formatINR(FREE_DELIVERY_ABOVE))}</li>
                <li className="flex gap-2"><ReceiptText aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.5} />{s.buy.gst}</li>
              </ul>
            </section>
          )}

        </div>

          <section aria-labelledby="offers" className="min-w-0 lg:sticky lg:top-[8.5rem] lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <h2 id="offers" className="h2 mb-2">{SHOW_PRICES ? s.buy.offers(offers.length) : s.buy.quoteTitle}</h2>
            {onBike.length > 0 && <p className="mb-2 text-sm text-dim">{s.buy.perBike(qty)}</p>}
            <ul className="space-y-3">
              {(SHOW_PRICES ? offers : offers.slice(0, 1)).map((o, i) => (
                <li key={o.sellerId} className="card p-4">
                  {!SHOW_PRICES && mrp !== undefined && (
                    <div className="mb-3">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-2xl font-bold">{formatINR(mrp)}</span>
                        <span className="text-sm text-dim">{s.buy.mrp}. {s.buy.taxes}</span>
                      </p>
                      <p className="text-sm text-dim">{s.buy.vary}</p>
                    </div>
                  )}
                  {!SHOW_PRICES && <p className="mb-3 text-sm text-dim">{mrp !== undefined ? s.buy.quoteNotePriced : s.buy.quoteNote}</p>}
                  {SHOW_PRICES && <dl className="mb-3 grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1">
                    <dt className="text-sm text-dim">{s.buy.soldBy}</dt>
                    <dd className="text-right font-semibold">{o.sellerName}</dd>
                    <dt className="text-sm text-dim">{s.buy.price}</dt>
                    <dd className="text-right">
                      <span className="text-2xl font-bold">{formatINR(o.price)}</span>
                      {o.mrp > o.price && (
                        <span className="ml-2 text-sm">
                          <s className="text-dim"><span className="sr-only">{s.buy.mrp} </span>{formatINR(o.mrp)}</s>{" "}
                          <span className="rounded bg-ground px-1.5 font-semibold">{s.buy.off(percentOff(o.price, o.mrp))}</span>
                        </span>
                      )}
                      <span className="block text-xs text-dim">{s.buy.taxes}. {s.demo.price}.</span>
                    </dd>
                    <dt className="text-sm text-dim">{s.buy.dispatchLabel}</dt>
                    <dd className="text-right">{s.buy.dispatch(o.dispatchDays)}</dd>
                  </dl>}
                  {/* remounted when the saved bike changes, so a ticked confirmation never carries over */}
                  <AddToCart key={`${saved?.configId}.${saved?.colourId}`} partNo={part.partNo} sellerId={o.sellerId} qty={qty} name={SHOW_PRICES ? `${part.name}, ${o.sellerName}` : part.name} withQty buyNow confirm={confirm}
                    bar={i === 0 ? (
                      <>
                        {SHOW_PRICES && <span className="block text-lg leading-tight font-bold">{formatINR(o.price)}</span>}
                        {mrp !== undefined && <PriceTag mrp={mrp} className="mb-1 text-lg" />}
                        <FitChip state={fit.state} splitAttr={fit.splitAttr} />
                      </>
                    ) : undefined} />
                  {!SHOW_PRICES && mrp === undefined && (
                    <a href={askPriceUrl(part)} target="_blank" rel="noopener noreferrer" className="btn btn-quiet mt-2 w-full"><MessageCircle aria-hidden="true" className="size-5" />{s.buy.askPrice}</a>
                  )}
                </li>
              ))}
            </ul>
          </section>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <section className="pt-2">
            <h2 className="h2 mb-1">{s.part.where}</h2>
            <p className="mb-2 text-sm text-dim">{bikeLabel(configById(shownConfig)!)}</p>
            <Link href={`/bike/${shownConfig}/diagrams/${places[0].figureId}?h=${places[0].key}`} className="block">
              <DrawingThumb configId={shownConfig} figure={figure} keyNo={places[0].key} />
            </Link>
            <ul className="row-list mt-2">
              {places.map((o) => (
                <li key={`${o.figureId}-${o.key}`}>
                  <Link href={`/bike/${shownConfig}/diagrams/${o.figureId}?h=${o.key}`} className="flex min-h-12 flex-wrap items-center justify-between gap-2 py-1 text-sm hover:text-accent">
                    <span>{sectionLabel(shownConfig, o.figureId)}, {s.part.key(o.key)}</span>
                    <span className="link">{s.part.viewDrawing}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {versions.length > 0 && (
        <section id="versions" className="pt-8">
          <h2 className="h2 mb-3">{fit.state === "NO" ? s.fit.seeRight : s.fit.compare}</h2>
          <PartGrid parts={versions} bike={ctx} />
        </section>
      )}

      {extras.length > 0 && (
        <section className="pt-8">
          <h2 className="h2 mb-3">{s.part.alsoNeeded}</h2>
          <PartGrid parts={extras} bike={ctx} />
        </section>
      )}

      <section className="pt-8">
        <h2 className="h2 mb-3">{s.part.compatibility}</h2>
        <ul className="card row-list">
          {configIdsOf(part).map((configId) => {
            const config = configById(configId)!;
            const listed = occurrencesOn(part, configId);
            const paints = paintsOf(part, configId);
            const depends = !paints && listed.every((o) => o.row.version);
            const mine = saved?.configId === configId;
            return (
              <li key={configId} className={`flex flex-wrap items-center gap-x-4 gap-y-2 p-3 ${mine ? "bg-accent-tint" : ""}`}>
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-semibold">
                    {bikeLabel(config)}
                    {mine && <span className="ml-2 text-sm text-accent-strong">{s.part.yours}</span>}
                  </p>
                  <p className="text-sm break-words text-dim">{s.part.listed}: {[...new Set(listed.map((o) => sectionLabel(configId, o.figureId)))].join("; ")}</p>
                  {paints && <p className="text-sm text-check">{s.part.paintNote(paints.map((p) => p.name).join(", "))}</p>}
                  {depends && <p className="text-sm text-check">{s.part.versionNote}</p>}
                </div>
                {!mine && (
                  <form action={saveBike}>
                    <input type="hidden" name="configId" value={configId} />
                    <button className="btn btn-quiet" aria-label={`${s.part.choose}: ${bikeLabel(config)}`}>{s.part.choose}</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-dim">{s.part.source(sourceRef(shownConfig))}</p>
      </section>
    </div>
  );
}
