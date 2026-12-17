// One part number is one product across every book; each book adds fit rows for its own bike.
import { CONFIGS, configById } from "../bike/registry";
import { fitment, rowsFor, type BikeContext, type FitRow, type Supersession } from "../fitment";
import { BOOKS, type Figure, type Note } from "./books";
import { CATEGORIES, categoryOfSection, type CategoryId } from "./categories";
import { displayName } from "./names";
import { family, paintSections, placements, type Paint } from "./variants";

export type { Callout, Figure, Note } from "./books";
export { CATEGORIES, categoryOfSection, type CategoryId };
export type { Paint };

export type Occurrence = { configId: string; figureId: string; key: string; qty: number; remarks: string | null; row: FitRow };
export type Part = {
  slug: string;
  partNo: string;
  name: string;
  catalogueName: string;
  categoryIds: CategoryId[];
  occurrences: Occurrence[];
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const figureMaps = new Map(CONFIGS.map((c) => [c.id, new Map(BOOKS[c.id].figures.map((f) => [f.id, f]))]));
const paints = new Map(CONFIGS.map((c) => [c.id, [...paintSections(BOOKS[c.id].figures).values()]]));

// Several books repeat a title ("Fuel Tank" x7): tell the sections apart by paint, else by the book's own sub-title.
const labels = new Map(
  CONFIGS.map((c) => {
    const figures = BOOKS[c.id].figures;
    const painted = paintSections(figures);
    return [
      c.id,
      new Map(
        figures.map((f) => {
          const same = figures.filter((g) => g.title === f.title);
          const paint = painted.get(f.id)?.name;
          const extra = paint ?? (f.variant ? displayName(f.variant) : String(same.indexOf(f) + 1));
          const plain = same.length === 1 && (!paint || f.title.includes(paint));
          return [f.id, plain ? f.title : `${f.title}: ${extra}`];
        }),
      ),
    ];
  }),
);
export const sectionLabel = (configId: string, figureId: string) => labels.get(configId)?.get(figureId) ?? figureId;

export const figuresFor = (configId: string): Figure[] => (configById(configId) ? BOOKS[configId].figures : []);
export const figureById = (configId: string, figureId: string) => figureMaps.get(configId)?.get(figureId);
export const paintsFor = (configId: string): Paint[] => paints.get(configId) ?? [];
export const sourceRef = (configId: string) => BOOKS[configId].sourceRef;

// longest first, so "Fireball Black" is not half-matched by a shorter paint
const paintNames = [...new Set([...paints.values()].flat().map((p) => p.name))]
  .sort((a, b) => b.length - a.length)
  .map((name) => [new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), name] as const);
/** A part's name for people: sentence case, with paint names written as names. */
const partName = (desc: string) => paintNames.reduce((out, [pattern, name]) => out.replace(pattern, name), displayName(desc));

const byNumber = new Map<string, Part>();
const fitRows = new Map<string, FitRow[]>();
for (const { id: configId } of CONFIGS) {
  const placed = placements(configId, BOOKS[configId].figures);
  for (const figure of BOOKS[configId].figures) {
    const categoryId = categoryOfSection(figure.title);
    for (const item of figure.items) {
      const { partNo } = item;
      if (!partNo) continue;
      let part = byNumber.get(partNo);
      if (!part) {
        const name = partName(item.desc);
        part = { partNo, name, catalogueName: item.desc, slug: slugify(`${partNo} ${name}`).slice(0, 80), categoryIds: [], occurrences: [] };
        byNumber.set(partNo, part);
        fitRows.set(partNo, []);
      }
      if (categoryId && !part.categoryIds.includes(categoryId)) part.categoryIds.push(categoryId);
      const { row } = placed.get(partNo)!.find((p) => p.figureId === figure.id && p.key === item.key)!;
      part.occurrences.push({ configId, figureId: figure.id, key: item.key, qty: item.qty ?? 1, remarks: item.remarks, row });
      fitRows.get(partNo)!.push(row);
    }
  }
}

export const parts: Part[] = [...byNumber.values()];
const bySlug = new Map(parts.map((p) => [p.slug, p]));
export const partBySlug = (slug: string) => bySlug.get(slug);
export const partByNumber = (partNo: string) => byNumber.get(partNo);
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);

export const configIdsOf = (part: Part) => [...new Set(part.occurrences.map((o) => o.configId))];
export const occurrencesOn = (part: Part, configId: string) => part.occurrences.filter((o) => o.configId === configId);
/** How many one bike uses, read from that bike's own book. Without a bike we don't know, so 1. */
export const qtyOn = (part: Part, configId?: string) => (configId ? (occurrencesOn(part, configId)[0]?.qty ?? 1) : 1);

export const HARDWARE = /\b(washer|screr?w|bolt|nut|circlip|clip|o[\s-]?ring|strap|split pin|rivet)\b/i;

/** In the book's order, with fasteners last: nobody opens "Brakes" looking for a washer. */
export const partsInCategory = (id: CategoryId, configId?: string) =>
  parts
    .filter((p) =>
      configId
        ? occurrencesOn(p, configId).some((o) => categoryOfSection(figureById(configId, o.figureId)!.title) === id)
        : p.categoryIds.includes(id),
    )
    .sort((a, b) => Number(HARDWARE.test(a.catalogueName)) - Number(HARDWARE.test(b.catalogueName)));

// The books say "may be superseded by" and never say the newer part fits where the old one did:
// every link stays backwardCompatible: false until a distributor or service bulletin confirms it.
const noteKey = (n: Note) => `${n.from}|${n.kind}|${n.to}`;
export const notes: Note[] = [...new Map(CONFIGS.flatMap((c) => BOOKS[c.id].notes).map((n) => [noteKey(n), n])).values()];
const supersessions: Supersession[] = notes
  .filter((n) => n.kind === "supersededBy")
  .map((n) => ({ oldId: n.from, newId: n.to, backwardCompatible: false }));

export const partFitment = (part: Part, bike: BikeContext | null) => fitment(rowsFor(part.partNo, fitRows, supersessions), bike);

/** The answer for one place on a drawing: a part may be certain elsewhere on the bike and a version here. */
export function positionFitment(part: Part, configId: string, figureId: string, key: string, bike: BikeContext | null) {
  const here = part.occurrences.filter((o) => o.configId === configId && o.figureId === figureId && o.key === key);
  // a different saved bike gets the whole-part answer; no saved bike is judged against this book
  if (bike && !bike.candidates.includes(configId)) return partFitment(part, bike);
  return fitment(here.map((o) => o.row), bike ?? { candidates: [configId] });
}

/** Paints the part is limited to on one bike, or null when paint does not matter. */
export function paintsOf(part: Part, configId: string): Paint[] | null {
  const rows = occurrencesOn(part, configId).map((o) => o.row);
  if (!rows.length || rows.some((r) => !r.colourId)) return null;
  const ids = new Set(rows.map((r) => r.colourId));
  return paintsFor(configId).filter((p) => ids.has(p.id));
}

export function notesFor(partNo: string) {
  return {
    supersededBy: notes.filter((n) => n.kind === "supersededBy" && n.from === partNo).map((n) => n.to),
    replaces: notes.filter((n) => n.kind === "supersededBy" && n.to === partNo).map((n) => n.from),
    alternates: notes
      .filter((n) => n.kind === "alternate" && (n.from === partNo || n.to === partNo))
      .map((n) => (n.from === partNo ? n.to : n.from)),
  };
}

const role = (p: Part) => p.catalogueName.split(",")[0].trim().toUpperCase();
const familiesOf = (part: Part) =>
  new Set(part.occurrences.map((o) => family(figureById(o.configId, o.figureId)!.title)));

/** The same job on the saved bike: what to offer when this one doesn't fit, or to compare versions. */
export function sameRoleParts(part: Part, configId: string, bike: BikeContext, limit = 6): Part[] {
  const wanted = familiesOf(part);
  const found = new Set<Part>();
  for (const figure of figuresFor(configId)) {
    if (!wanted.has(family(figure.title))) continue;
    for (const { partNo } of figure.items) {
      const other = partNo ? byNumber.get(partNo) : undefined;
      if (other && other !== part && role(other) === role(part) && partFitment(other, bike).state !== "NO") found.add(other);
    }
  }
  return [...found].slice(0, limit);
}

/** Other parts on the same drawing that are usually renewed together (seals, washers, clips). */
export function alsoNeeded(part: Part, configId: string): Part[] {
  const place = occurrencesOn(part, configId)[0];
  const small = /GASKET|O[\s-]?RING|WASHER|SEAL|CIRCLIP|SPLIT PIN/i;
  if (!place || small.test(part.catalogueName)) return [];
  const words = part.catalogueName.toUpperCase().match(/[A-Z]{4,}/g) ?? [];
  const found = figureById(configId, place.figureId)!.items
    .map((i) => (i.partNo ? byNumber.get(i.partNo) : undefined))
    .filter((p): p is Part => !!p && p !== part && small.test(p.catalogueName) && words.some((w) => p.catalogueName.toUpperCase().includes(w)));
  return [...new Set(found)].slice(0, 4);
}

// Common wear parts picked by hand for the 650 twins. Not RE's service schedule: we don't hold it yet.
const SERVICE_NUMBERS = ["575139/F", "576029/C", "574158/A", "RAB00082/A", "RAB00083/A", "148125/E"];

/** Offered only to a bike whose own book lists every one of them without conditions. */
export function serviceBasket(configId: string): Part[] {
  const basket = SERVICE_NUMBERS.map((no) => byNumber.get(no)).filter((p): p is Part => !!p);
  const certain = basket.every((p) => partFitment(p, { candidates: [configId] }).state === "FITS");
  return basket.length === SERVICE_NUMBERS.length && certain ? basket : [];
}
