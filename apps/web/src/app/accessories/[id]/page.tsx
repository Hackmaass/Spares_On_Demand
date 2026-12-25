import { Check, ChevronDown, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { Crumbs } from "@/components/crumbs";
import { AccessoryGrid, Picture } from "@/features/accessories/accessory-list";
import { jsonLd, OPEN_GRAPH, SITE_URL } from "@/lib/seo";
import { s } from "@/lib/strings";
import { accessoryById, ACCESSORY_CATEGORY, accessoryLabel, brandOf, byMake, priceRequestUrl, typeOf } from "@/server/accessories";
import { relatedAccessories } from "@/server/accessories/list";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = accessoryById((await params).id);
  if (!a) return { title: s.notFound.title };
  return {
    title: accessoryLabel(a),
    description: `${a.summary} ${a.about[0]}`.slice(0, 300),
    // a shared link shows the product; one without a picture keeps the site's own
    ...(a.image && { openGraph: { ...OPEN_GRAPH, images: [{ url: a.image.src, width: a.image.width, height: a.image.height, alt: accessoryLabel(a) }] } }),
  };
}

export default async function AccessoryPage({ params }: Props) {
  const a = accessoryById((await params).id);
  if (!a) notFound();
  const brand = brandOf(a);
  const type = typeOf(a);
  const makes = byMake(a.fits);
  const related = relatedAccessories(a);
  const ask = priceRequestUrl(process.env.ORDER_WHATSAPP || s.footer.whatsapp, a);
  const typeHref = `/c/${ACCESSORY_CATEGORY}?type=${type.id}`;

  // no Offer: the shop quotes, and a made-up price would be an invented claim
  const structured = {
    "@context": "https://schema.org", "@type": "Product", name: `${a.name}${a.code ? ` ${a.code}` : ""}`, description: a.about.join(" "), brand: { "@type": "Brand", name: brand.name },
    category: type.name, url: `${SITE_URL}/accessories/${a.id}`, ...(a.code && { mpn: a.code }), ...(a.image && { image: `${SITE_URL}${a.image.src}` }),
  };
  const askButton = (className: string) => (
    <a href={ask} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${className}`}><MessageCircle aria-hidden="true" className="size-5" />{s.accessories.askPrice}</a>
  );

  return (
    <div className="shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <Crumbs items={[{ label: s.accessories.heading, href: `/c/${ACCESSORY_CATEGORY}` }, { label: type.name, href: typeHref }, { label: a.code ?? a.name }]} />

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
        <figure className="card p-3 lg:sticky lg:top-[8.5rem]">
          <Picture a={a} first alt={a.image ? `${brand.name} ${a.name}` : ""} sizes="(min-width: 1024px) 36rem, 95vw" className="" />
          {a.pictureNote && <figcaption className="pt-3 text-sm text-dim">{a.pictureNote}</figcaption>}
        </figure>

        <div className="min-w-0 space-y-4">
          <section className="card p-4">
            <p className="text-sm text-dim">{brand.name}</p>
            <h1 className="h1">{a.name}</h1>
            {a.kind && <p className="mt-1 text-dim">{a.kind}</p>}
            {a.code && (
              <div className="mt-3 flex items-center justify-between gap-3 border-y border-line py-2">
                <dl className="min-w-0">
                  <dt className="text-xs text-dim">{s.accessories.number}</dt>
                  <dd className="partno text-xl leading-tight font-semibold select-all">{a.code}</dd>
                </dl>
                <CopyButton value={a.code} />
              </div>
            )}
            {a.finishes && (
              <dl className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <dt className="text-dim">{s.accessories.finishes}</dt>
                <dd className="flex flex-wrap gap-1.5">{a.finishes.map((f) => <span key={f} className="border border-line bg-ground px-2 py-1">{f}</span>)}</dd>
              </dl>
            )}
            {a.points && (
              <ul className="mt-3 space-y-1.5">
                {a.points.map((p) => <li key={p} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" /><span>{p}</span></li>)}
              </ul>
            )}
            {askButton("mt-4 w-full max-lg:hidden")}
            <p className="mt-3 text-sm text-dim">{s.accessories.note}</p>
          </section>

          <section className="pt-2">
            <h2 className="h2 mb-2">{s.accessories.about}</h2>
            <div className="max-w-[56ch] space-y-3">{a.about.map((p) => <p key={p}>{p}</p>)}</div>
          </section>

          {!!a.specs?.length && (
            <section className="pt-2">
              <h2 className="h2 mb-2">{s.accessories.specs}</h2>
              <dl className="card row-list">
                {a.specs.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[2fr_3fr] gap-3 px-3 py-2.5"><dt className="text-dim">{label}</dt><dd className="font-semibold break-words">{value}</dd></div>
                ))}
              </dl>
            </section>
          )}

          <section className="pt-2">
            <h2 className="h2 mb-2">{s.accessories.bikesTitle}</h2>
            {a.fitNote && <p className="mb-3 max-w-prose">{a.fitNote}</p>}
            {!a.fits.length && !a.fitNote && <p className="max-w-prose">{s.accessories.noFits}</p>}
            {makes.length > 0 && (
              <div className="card row-list">
                {makes.map(([make, fits]) => (
                  <details key={make} open={makes.length === 1}>
                    <summary className="flex min-h-12 cursor-pointer items-center gap-3 px-3 py-2">
                      <span className="flex-1 font-semibold">{make}</span>
                      <span className="text-sm text-dim">{s.accessories.bikes(fits.length)}</span>
                      <ChevronDown aria-hidden="true" className="size-5 shrink-0" />
                    </summary>
                    <ul className="row-list border-t border-line text-sm">
                      {fits.map((f, i) => (
                        <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 px-3 py-2">
                          <span className="min-w-0 break-words"><span className="font-semibold">{f.model}</span>{f.years && <span className="text-dim"> {f.years}</span>}</span>
                          {f.note && <span>{f.note}</span>}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-10">
          <h2 className="h2 mb-3">{s.accessories.related}</h2>
          <AccessoryGrid items={related} />
        </section>
      )}

      {/* the phone's bottom bar carries the page's one action */}
      <div className="buybar lg:hidden">{askButton("w-full")}</div>
    </div>
  );
}
