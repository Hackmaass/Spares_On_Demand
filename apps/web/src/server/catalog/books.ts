// shortcut: the catalogue is generated JSON read into memory; move to Drizzle + Supabase (docs/dev/06)
// when the admin import arrives. Only this folder changes.
import bullet from "./data/bullet-350-es-bs6.json";
import classic350Bs3 from "./data/classic-350-bs3.json";
import classic350Dual from "./data/classic-350-bs6-dual-abs.json";
import classic350Single from "./data/classic-350-bs6-single-abs.json";
import classic500 from "./data/classic-500-bs3.json";
import gt650 from "./data/continental-gt-650-bs6.json";
import himalayanBs3 from "./data/himalayan-bs3.json";
import himalayanBs6 from "./data/himalayan-bs6.json";
import interceptor from "./data/interceptor-650-bs6.json";
import meteorFireball from "./data/meteor-350-fireball.json";
import meteorStellar from "./data/meteor-350-stellar.json";
import meteorSupernova from "./data/meteor-350-supernova.json";

export type Callout = { key: string; x: number; y: number };
export type Figure = {
  id: string;
  title: string;
  /** the section's name exactly as the book's contents print it */
  raw: string;
  variant: string | null;
  page: number;
  items: { key: string; partNo: string | null; desc: string; qty: number | null; remarks: string | null }[];
  drawings: { file: string; width: number; height: number; callouts: Callout[] }[];
  assemblies: Record<string, string[]>;
};
export type Note = { from: string; kind: "supersededBy" | "alternate"; to: string };
export type Book = { sourceRef: string; figures: Figure[]; notes: Note[] };

/** Keys are the config ids in server/bike/registry. */
export const BOOKS = {
  "bullet-350-es-bs6": bullet,
  "classic-350-bs3": classic350Bs3,
  "classic-350-bs6-dual-abs": classic350Dual,
  "classic-350-bs6-single-abs": classic350Single,
  "classic-500-bs3": classic500,
  "continental-gt-650-bs6": gt650,
  "interceptor-650-bs6": interceptor,
  "himalayan-bs3": himalayanBs3,
  "himalayan-bs6": himalayanBs6,
  "meteor-350-fireball": meteorFireball,
  "meteor-350-stellar": meteorStellar,
  "meteor-350-supernova": meteorSupernova,
} as unknown as Record<string, Book>;
