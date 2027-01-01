import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { CategoryGrid } from "@/components/category-grid";
import { Crumbs } from "@/components/crumbs";
import { Listing, type ListQuery } from "@/components/listing";
import { AccessoryGrid } from "@/features/accessories/accessory-list";
import { noBikeChosen, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { shopWhatsAppUrl } from "@/lib/shop";
import { s } from "@/lib/strings";
import { bikeContext } from "@/server/bike";
import { ACCESSORY_CATEGORY } from "@/server/accessories";
import { searchAccessories } from "@/server/accessories/search";
import { CATEGORIES } from "@/server/catalog";
import { search } from "@/server/search";

const SHOWN = 24;

export const metadata: Metadata = { title: s.header.searchLabel, ...PRIVATE };

export default async function Search({ searchParams }: { searchParams: Promise<ListQuery> }) {
  const query = await searchParams;
  const q = (typeof query.q === "string" ? query.q : "").trim().slice(0, 80);
  const result = search(q);
  if (result.exact) redirect(`/parts/${result.exact.slug}`);
  const bike = bikeContext(await savedBike());
  const found = result.parts.length > 0;
  const accessories = searchAccessories(q);

  return (
    <div className="shell">
      <Crumbs items={[{ label: s.header.searchLabel }]} />
      <h1 className="h1 mb-3">{!q ? s.list.startTitle : found || accessories.length > 0 ? s.list.results(q) : s.list.emptyTitle(q)}</h1>
      {result.note && (
        <p className="mb-3 rounded-card bg-check-tint p-3 text-check">
          {s.list.noteLead(q)} {s.part.bookSays}: {(result.note.kind === "supersededBy" ? s.part.superseded : s.part.alternate)(result.note.from, result.note.to)} {s.part.unconfirmed}
        </p>
      )}
      {found && accessories.length > 0 && (
        <p className="mb-3"><a href="#accessories" className="link inline-flex min-h-12 items-center font-semibold">{s.accessories.matches(accessories.length)}</a></p>
      )}
      {found ? (
        <Listing parts={result.parts} bike={bike} query={{ ...query, q }} path="/search" categoryFilter anyBike={await noBikeChosen()} />
      ) : accessories.length === 0 && (
        <>
          <p className="mb-4 max-w-prose text-dim">{q ? s.list.emptyBody : s.list.startBody}</p>
          {q && (
            <a href={shopWhatsAppUrl(s.list.askText(q))} target="_blank" rel="noopener noreferrer" className="btn btn-primary mb-6">
              <MessageCircle aria-hidden="true" className="size-5" />{s.list.askUs}
            </a>
          )}
          <CategoryGrid items={CATEGORIES.map((c) => ({ id: c.id, name: c.name, href: `/c/${c.id}` }))} />
        </>
      )}
      {accessories.length > 0 && (
        <section id="accessories" aria-labelledby="accessories-title" className={`scroll-mt-4 ${found ? "mt-10" : ""}`}>
          <div className="mb-3 flex items-baseline justify-between gap-3 border-t-2 border-ink pt-3">
            <h2 id="accessories-title" className="text-xl font-extrabold [font-stretch:108%]">{s.accessories.heading}</h2>
            <p className="shrink-0 text-sm text-dim">{s.accessories.products(accessories.length)}</p>
          </div>
          <p className="mb-4 max-w-prose text-pretty text-dim">{s.accessories.note}</p>
          <AccessoryGrid items={accessories.slice(0, SHOWN).map((l) => l.a)} matched={new Map(accessories.map((l) => [l.a.id, l.matched]))} />
          {accessories.length > SHOWN && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-sm text-dim">{s.accessories.firstOf(SHOWN, accessories.length)}</p>
              <Link href={`/c/${ACCESSORY_CATEGORY}`} className="btn btn-outline">{s.accessories.browse}</Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
