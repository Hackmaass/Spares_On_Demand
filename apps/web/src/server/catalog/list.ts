// Filtering, sorting and paging shared by search and category listings.
import type { BikeContext } from "../fitment";
import { bestOffer } from "../offers";
import { categoryOfSection, figureById, HARDWARE, partFitment, type CategoryId, type Part } from ".";

export const PAGE_SIZE = 24;
export const SORTS = ["relevance", "low", "high"] as const;
export type Sort = (typeof SORTS)[number];

/** What a list shows for this bike: everything that is not a known misfit, or everything when asked. */
export const visibleParts = (all: Part[], bike: BikeContext | null, showAll?: boolean) =>
  !bike || showAll ? all : all.filter((p) => partFitment(p, bike).state !== "NO");

export function listParts(all: Part[], bike: BikeContext | null, opts: { showAll?: boolean; sort?: string; page?: string }) {
  const fitting = visibleParts(all, bike, opts.showAll);
  const sort: Sort = SORTS.find((s) => s === opts.sort) ?? "relevance";
  const sorted =
    sort === "relevance" ? fitting : [...fitting].sort((a, b) => (bestOffer(a).price - bestOffer(b).price) * (sort === "low" ? 1 : -1));
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(opts.page)) || 1));
  return { items: sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: sorted.length, hidden: all.length - fitting.length, page, pages, sort };
}

/** The drawing section names say where a part sits; "(Old Type)" and "(Classic 350)" are the same place. */
const place = (title: string) =>
  title.replace(/\s*\([^)]*\)/g, "").replace(/\s+[-–]\s+/g, " ").replace(/\bAnd\b/g, "and").replace(/\s+/g, " ").trim() || title;

/** Where a part sits: its section on this bike (or the commonest across bikes), within one category if given. */
export function placeOf(part: Part, configId?: string, categoryId?: CategoryId): string | undefined {
  const counts = new Map<string, number>();
  for (const o of part.occurrences) {
    if (configId && o.configId !== configId) continue;
    const title = figureById(o.configId, o.figureId)?.title;
    if (!title || (categoryId && categoryOfSection(title) !== categoryId)) continue;
    counts.set(place(title), (counts.get(place(title)) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
}

const byName = (a: Part, b: Part) => Number(HARDWARE.test(a.catalogueName)) - Number(HARDWARE.test(b.catalogueName)) || a.name.localeCompare(b.name);

/** Parts grouped by where they sit, groups and parts A to Z, fasteners last within a group. */
export function groupParts(items: Part[], configId?: string, categoryId?: CategoryId) {
  const groups = new Map<string, Part[]>();
  for (const p of items) {
    const title = placeOf(p, configId, categoryId) ?? "Other";
    groups.set(title, [...(groups.get(title) ?? []), p]);
  }
  return [...groups].sort((a, b) => a[0].localeCompare(b[0])).map(([title, parts]) => ({ title, parts: parts.sort(byName) }));
}
