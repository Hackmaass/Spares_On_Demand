import Link from "next/link";
import { s } from "@/lib/strings";
import { listParts, SORTS } from "@/server/catalog/list";
import type { Part } from "@/server/catalog";
import type { BikeContext } from "@/server/fitment";
import { PartList } from "./part-row";

export type ListQuery = { q?: string; all?: string; sort?: string; page?: string };

/** Filters live in the URL so the list is shareable and Back works. */
export function Listing({ parts, bike, query, path }: { parts: Part[]; bike: BikeContext | null; query: ListQuery; path: string }) {
  const r = listParts(parts, bike, { showAll: query.all === "1", sort: query.sort, page: query.page });
  const href = (change: Partial<ListQuery>) => {
    const next = new URLSearchParams(
      Object.entries({ q: query.q, all: query.all, sort: query.sort, ...change }).filter((e): e is [string, string] => !!e[1]),
    );
    return next.size ? `${path}?${next}` : path;
  };
  return (
    <>
      <div className="flex items-center justify-between gap-2 border-y-2 border-line py-1">
        <p className="shrink-0 text-sm font-semibold">{s.list.count(r.total)}</p>
        <div className="flex items-center overflow-x-auto" role="group" aria-label={s.list.sort}>
          {SORTS.map((sort) => (
            <Link key={sort} href={href({ sort: sort === "relevance" ? undefined : sort })} aria-current={r.sort === sort ? "true" : undefined}
              className="flex min-h-12 shrink-0 items-center px-1.5 text-sm font-semibold text-dim hover:text-cyan aria-[current=true]:text-gold aria-[current=true]:underline">
              {s.list.sorts[sort]}
            </Link>
          ))}
        </div>
      </div>
      {bike && (r.hidden > 0 || query.all === "1") && (
        <p className="mt-3">
          {query.all !== "1" && <span className="text-dim">{s.list.onlyFits} ({r.hidden}). </span>}
          <Link href={href({ all: query.all === "1" ? undefined : "1" })} className="link inline-flex min-h-12 items-center">
            {query.all === "1" ? s.list.hide : s.list.showAll}
          </Link>
        </p>
      )}
      <PartList parts={r.items} bike={bike} />
      {r.pages > 1 && (
        <nav aria-label={s.list.page(r.page, r.pages)} className="mt-4 flex items-center justify-between gap-2">
          {r.page > 1 ? <Link className="btn btn-ghost" href={href({ page: String(r.page - 1) })}>{s.list.previous}</Link> : <span />}
          <span className="text-dim">{s.list.page(r.page, r.pages)}</span>
          {r.page < r.pages ? <Link className="btn btn-ghost" href={href({ page: String(r.page + 1) })}>{s.list.next}</Link> : <span />}
        </nav>
      )}
    </>
  );
}
