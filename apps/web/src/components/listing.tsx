import { ArrowUpDown, Motorbike, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { SHOW_PRICES } from "@/lib/flags";
import { s } from "@/lib/strings";
import { CATEGORIES, type CategoryId, type Part } from "@/server/catalog";
import { listParts, SORTS } from "@/server/catalog/list";
import type { BikeContext } from "@/server/fitment";
import { PartGrid } from "./part-card";

export type ListQuery = { q?: string; all?: string; sort?: string; page?: string; cat?: string };

/** Sort and filters live in the URL, so a list can be shared and Back works. */
export function Listing({ parts, bike, query, path, categoryFilter = false, categoryId }: {
  parts: Part[]; bike: BikeContext | null; query: ListQuery; path: string; categoryFilter?: boolean; categoryId?: CategoryId;
}) {
  const showAll = query.all === "1";
  const category = categoryFilter ? CATEGORIES.find((c) => c.id === query.cat) : undefined;
  const within = category ? parts.filter((p) => p.categoryIds.includes(category.id)) : parts;
  // the only sorts besides relevance are by price
  const r = listParts(within, bike, { showAll, sort: SHOW_PRICES ? query.sort : undefined, page: query.page });
  const href = (change: Partial<ListQuery>) => {
    const next = new URLSearchParams(
      Object.entries({ q: query.q, all: query.all, sort: query.sort, cat: query.cat, ...change }).filter((e): e is [string, string] => !!e[1]),
    );
    return next.size ? `${path}?${next}` : path;
  };
  const option = "flex min-h-12 items-center rounded-card px-3 hover:bg-ground aria-[current=true]:bg-accent-tint aria-[current=true]:font-semibold aria-[current=true]:text-accent-strong";

  const sorts = (
    <ul>
      {SORTS.map((sort) => (
        <li key={sort}>
          <Link href={href({ sort: sort === "relevance" ? undefined : sort })} aria-current={r.sort === sort} className={option}>{s.list.sorts[sort]}</Link>
        </li>
      ))}
    </ul>
  );
  const filters = (
    <>
      {bike && (
        <ul className="mb-3">
          <li><Link href={href({ all: undefined })} aria-current={!showAll} className={option}>{s.list.fitsOnly}</Link></li>
          <li><Link href={href({ all: "1" })} aria-current={showAll} className={option}>{s.list.allBikes}</Link></li>
        </ul>
      )}
      {categoryFilter && (
        <>
          <p className="px-3 pt-2 text-sm font-semibold">{s.list.category}</p>
          <ul>
            <li><Link href={href({ cat: undefined })} aria-current={!category} className={option}>{s.list.anyCategory}</Link></li>
            {CATEGORIES.filter((c) => parts.some((p) => p.categoryIds.includes(c.id))).map((c) => (
              <li key={c.id}><Link href={href({ cat: c.id })} aria-current={category?.id === c.id} className={option}>{c.name}</Link></li>
            ))}
          </ul>
        </>
      )}
    </>
  );
  const hasFilters = !!bike || categoryFilter;

  return (
    <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:items-start lg:gap-6">
      <aside className="card hidden p-2 lg:block">
        {SHOW_PRICES && (
          <>
            <p className="px-3 py-2 font-semibold">{s.list.sort}</p>
            {sorts}
          </>
        )}
        {hasFilters && <p className={`px-3 py-2 font-semibold ${SHOW_PRICES ? "mt-2 border-t border-line" : ""}`}>{s.list.filters}</p>}
        {filters}
      </aside>

      <div className="min-w-0">
        {!bike && (
          <button type="button" popoverTarget="bike-sheet" className="card mb-3 flex min-h-12 w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm">
            <Motorbike aria-hidden="true" className="size-5 shrink-0" />
            <span className="min-w-0 flex-1 font-semibold">{s.fit.nobike}</span>
            <span className="shrink-0 font-semibold underline underline-offset-4">{s.header.selectBike}</span>
          </button>
        )}
        <p className="mb-3 text-sm text-dim">
          {s.list.count(r.total)}
          {r.hidden > 0 && <>{". "}{s.list.hidden(r.hidden)}{". "}<Link href={href({ all: "1" })} className="link inline-block py-4 -my-4">{s.list.allBikes}</Link></>}
        </p>
        {r.total ? <PartGrid parts={r.items} bike={bike} categoryId={categoryId ?? category?.id} /> : <p className="card p-4">{s.list.noneFit}</p>}
        {r.pages > 1 && (
          <nav aria-label={s.list.page(r.page, r.pages)} className="mt-4 flex items-center justify-between gap-2">
            {r.page > 1 ? <Link className="btn btn-outline" href={href({ page: String(r.page - 1) })}>{s.list.previous}</Link> : <span />}
            <span className="text-sm text-dim">{s.list.page(r.page, r.pages)}</span>
            {r.page < r.pages ? <Link className="btn btn-outline" href={href({ page: String(r.page + 1) })}>{s.list.next}</Link> : <span />}
          </nav>
        )}
      </div>

      {/* Boodmo's bottom bar on phones */}
      {(SHOW_PRICES || hasFilters) && (
        <div className="buybar flex gap-0 !p-0 lg:hidden">
          {SHOW_PRICES && (
            <button type="button" popoverTarget="sort-sheet" className="flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2 text-sm font-semibold uppercase">
              <ArrowUpDown aria-hidden="true" className="size-4" />{s.list.sort}
            </button>
          )}
          {hasFilters && (
            <button type="button" popoverTarget="filter-sheet" className={`flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2 text-sm font-semibold uppercase ${SHOW_PRICES ? "border-l border-line" : ""}`}>
              <SlidersHorizontal aria-hidden="true" className="size-4" />{s.list.filters}
            </button>
          )}
        </div>
      )}
      {SHOW_PRICES && (
        <div key={`sort-${href({})}`} id="sort-sheet" popover="auto" className="sheet">
          <p className="px-3 pb-2 font-semibold">{s.list.sort}</p>
          {sorts}
        </div>
      )}
      {hasFilters && (
        <div key={`filter-${href({})}`} id="filter-sheet" popover="auto" className="sheet">
          <p className="px-3 pb-2 font-semibold">{s.list.filters}</p>
          {filters}
        </div>
      )}
    </div>
  );
}
