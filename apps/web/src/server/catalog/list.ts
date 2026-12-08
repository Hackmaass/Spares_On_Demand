// Filtering, sorting and paging shared by search and category listings.
import type { BikeContext } from "../fitment";
import { bestOffer } from "../offers";
import { partFitment, type Part } from ".";

export const PAGE_SIZE = 24;
export const SORTS = ["relevance", "low", "high"] as const;
export type Sort = (typeof SORTS)[number];

export function listParts(all: Part[], bike: BikeContext | null, opts: { showAll?: boolean; sort?: string; page?: string }) {
  const fitting = !bike || opts.showAll ? all : all.filter((p) => partFitment(p, bike).state !== "NO");
  const sort: Sort = SORTS.find((s) => s === opts.sort) ?? "relevance";
  const sorted =
    sort === "relevance" ? fitting : [...fitting].sort((a, b) => (bestOffer(a).price - bestOffer(b).price) * (sort === "low" ? 1 : -1));
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(opts.page)) || 1));
  return { items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: sorted.length, hidden: all.length - fitting.length, page, pages, sort };
}
