import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SearchForm } from "@/components/header";
import { Listing, type ListQuery } from "@/components/listing";
import { PixelIcon } from "@/components/pixel-icon";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, GT650 } from "@/server/bike";
import { CATEGORIES } from "@/server/catalog";
import { search } from "@/server/search";

export const metadata: Metadata = { title: s.header.searchLabel };

export default async function Search({ searchParams }: { searchParams: Promise<ListQuery> }) {
  const query = await searchParams;
  const q = (typeof query.q === "string" ? query.q : "").trim().slice(0, 80);
  const result = search(q);
  if (result.exact) redirect(`/parts/${result.exact.slug}`);
  const bike = bikeContext(await savedBike());
  const found = result.parts.length > 0;

  return (
    <div className="shell pt-6">
      <SearchForm key={q} id="q-page" initial={q} />
      <h1 className="h1 mt-6 mb-4">{!q ? s.list.startTitle : found ? s.list.resultsFor(q) : s.list.emptyTitle(q)}</h1>
      {result.note && (
        <p className="frame mb-4 px-2 py-1">
          {s.list.noteLead(q)} {s.part.bookSays}: {(result.note.kind === "supersededBy" ? s.part.superseded : s.part.alternate)(result.note.from, result.note.to)} {s.part.unconfirmed}
        </p>
      )}
      {found ? (
        <Listing parts={result.parts} bike={bike} query={{ ...query, q }} path="/search" />
      ) : (
        <>
          <p className="max-w-prose text-dim">{q ? s.list.emptyBody : s.list.startBody}</p>
          <Link href={`/bike/${GT650.id}/diagrams`} className="btn btn-ghost mt-4">
            <PixelIcon name="drawing" size={18} />
            {s.home.drawings}
          </Link>
          <ul className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <li key={c.id}><Link href={`/c/${c.id}`} className="btn btn-quiet">{c.name}</Link></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
