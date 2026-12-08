// shortcut: the catalogue is a generated JSON file read into memory; move to Drizzle + Supabase
// (docs/dev/06) when the admin import or a second parts book arrives. Only this folder changes.
import book from "./data/gt650.json";
import { COLOURS, GT650, colourName, type ColourId } from "../bike";
import { fitment, rowsFor, type BikeContext, type FitRow, type Supersession } from "../fitment";
import { CATEGORIES, categoryOfFigure, type CategoryId } from "./categories";
import { displayName } from "./names";

export type Occurrence = { figureId: string; key: string; qty: number };
export type Part = {
  slug: string;
  partNo: string;
  name: string;
  catalogueName: string;
  categoryId: CategoryId;
  occurrences: Occurrence[];
  /** quantity fitted on one bike, from the first figure that lists it */
  qty: number;
  /** set when the book lists the part only under some tank colours */
  colours: ColourId[] | null;
};
export type Note = { from: string; kind: "supersededBy" | "alternate"; to: string };
export type Callout = { key: string; x: number; y: number };
export type Figure = {
  id: string;
  title: string;
  page: number;
  items: { key: string; partNo: string | null; desc: string; qty: number | null }[];
  drawings: { file: string; width: number; height: number; callouts: Callout[] }[];
  assemblies: Record<string, string[]>;
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const sourceRef: string = book.sourceRef;
export const notes = book.notes as Note[];

const rawFigures = book.figures as unknown as Figure[];

export const figures: Figure[] = rawFigures.map((f) => ({
  ...f,
  title: f.title === f.title.toUpperCase() ? displayName(f.title) : f.title,
}));

const byNumber = new Map<string, Part>();
for (const figure of figures) {
  for (const item of figure.items) {
    if (!item.partNo) continue;
    let part = byNumber.get(item.partNo);
    if (!part) {
      const name = displayName(item.desc);
      part = {
        slug: slugify(`${item.partNo} ${name}`).slice(0, 80),
        partNo: item.partNo,
        name,
        catalogueName: item.desc,
        categoryId: categoryOfFigure(figure.id).id,
        occurrences: [],
        qty: item.qty ?? 1,
        colours: null,
      };
      byNumber.set(item.partNo, part);
    }
    part.occurrences.push({ figureId: figure.id, key: item.key, qty: item.qty ?? 1 });
  }
}

// A part listed only in some of the five tank figures belongs to those colours.
for (const part of byNumber.values()) {
  const ids = part.occurrences.map((o) => o.figureId);
  if (!ids.every((id) => id.startsWith("fuel-tank-"))) continue;
  const colours = COLOURS.filter((c) => ids.includes(`fuel-tank-${c.id}`)).map((c) => c.id);
  if (colours.length < COLOURS.length) part.colours = colours;
}

export const parts: Part[] = [...byNumber.values()];

const bySlug = new Map(parts.map((p) => [p.slug, p]));
export const partBySlug = (slug: string) => bySlug.get(slug);
export const partByNumber = (partNo: string) => byNumber.get(partNo);
export const figureById = (id: string) => figures.find((f) => f.id === id);
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const partsInCategory = (id: CategoryId) => parts.filter((p) => p.categoryId === id);
export { CATEGORIES, categoryOfFigure, type CategoryId };

const fitRows = new Map<string, FitRow[]>(
  parts.map((p) => [
    p.partNo,
    p.colours ? p.colours.map((colourId) => ({ configId: GT650.id, colourId })) : [{ configId: GT650.id }],
  ]),
);
// The book says "may be superseded by" and never says the newer part fits where the old one did:
// every link stays backwardCompatible: false until a distributor or service bulletin confirms it.
const supersessions: Supersession[] = notes
  .filter((n) => n.kind === "supersededBy")
  .map((n) => ({ oldId: n.from, newId: n.to, backwardCompatible: false }));

// A paint-specific part never gets a blanket "fits GT 650" label: with no bike saved, every stocked
// config is a candidate (docs/dev/05 §1), so the answer is "check your paint".
export const partFitment = (part: Part, bike: BikeContext | null) =>
  fitment(rowsFor(part.partNo, fitRows, supersessions), bike ?? (part.colours ? { candidates: [GT650.id] } : null));

export const fitsColoursLabel = (part: Part) => part.colours?.map(colourName).join(", ");

export function notesFor(partNo: string) {
  return {
    supersededBy: notes.filter((n) => n.kind === "supersededBy" && n.from === partNo).map((n) => n.to),
    replaces: notes.filter((n) => n.kind === "supersededBy" && n.to === partNo).map((n) => n.from),
    alternates: notes
      .filter((n) => n.kind === "alternate" && (n.from === partNo || n.to === partNo))
      .map((n) => (n.from === partNo ? n.to : n.from)),
  };
}

/** The same role in another colour: what to offer when the chosen one doesn't fit. */
export function sameRoleParts(part: Part, bike: BikeContext): Part[] {
  if (!part.colours) return [];
  const role = (p: Part) => p.catalogueName.split(",")[0].trim().toUpperCase();
  return parts.filter((p) => p !== part && role(p) === role(part) && partFitment(p, bike).state === "FITS");
}

/** Other parts on the same drawing that are usually renewed together (seals, washers, clips). */
export function alsoNeeded(part: Part): Part[] {
  const figure = figureById(part.occurrences[0].figureId)!;
  const small = /GASKET|O[\s-]?RING|WASHER|SEAL|CIRCLIP|SPLIT PIN/i;
  if (small.test(part.catalogueName)) return [];
  const words = part.catalogueName.toUpperCase().match(/[A-Z]{4,}/g) ?? [];
  return figure.items
    .map((i) => (i.partNo ? byNumber.get(i.partNo) : undefined))
    .filter((p): p is Part => !!p && p !== part && small.test(p.catalogueName) && words.some((w) => p.catalogueName.toUpperCase().includes(w)))
    .slice(0, 4);
}

/** Common wear parts, by book part number. Not RE's service schedule: we don't hold it yet. */
export const SERVICE_BASKET = ["575139/F", "576029/C", "574158/A", "RAB00082/A", "RAB00083/A", "148125/E"]
  .map((no) => byNumber.get(no))
  .filter((p): p is Part => !!p);

export const serviceQty = (p: Part) => p.qty;
