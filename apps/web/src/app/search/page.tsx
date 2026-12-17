import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CategoryGrid } from "@/components/category-grid";
import { Crumbs } from "@/components/crumbs";
import { Listing, type ListQuery } from "@/components/listing";
import { noBikeChosen, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { bikeContext } from "@/server/bike";
import { CATEGORIES } from "@/server/catalog";
import { search } from "@/server/search";

export const metadata: Metadata = { title: s.header.searchLabel, ...PRIVATE };

export default async function Search({ searchParams }: { searchParams: Promise<ListQuery> }) {
  const query = await searchParams;
  const q = (typeof query.q === "string" ? query.q : "").trim().slice(0, 80);
  const result = search(q);
  if (result.exact) redirect(`/parts/${result.exact.slug}`);
  const bike = bikeContext(await savedBike());
  const found = result.parts.length > 0;

  return (
    <div className="shell">
      <Crumbs items={[{ label: s.header.searchLabel }]} />
      <h1 className="h1 mb-3">{!q ? s.list.startTitle : found ? s.list.results(q) : s.list.emptyTitle(q)}</h1>
      {result.note && (
        <p className="mb-3 rounded-card bg-check-tint p-3 text-check">
          {s.list.noteLead(q)} {s.part.bookSays}: {(result.note.kind === "supersededBy" ? s.part.superseded : s.part.alternate)(result.note.from, result.note.to)} {s.part.unconfirmed}
        </p>
      )}
      {found ? (
        <Listing parts={result.parts} bike={bike} query={{ ...query, q }} path="/search" categoryFilter anyBike={await noBikeChosen()} />
      ) : (
        <>
          <p className="mb-4 max-w-prose text-dim">{q ? s.list.emptyBody : s.list.startBody}</p>
          <CategoryGrid items={CATEGORIES.map((c) => ({ id: c.id, name: c.name, href: `/c/${c.id}` }))} />
        </>
      )}
    </div>
  );
}
