// shortcut: the catalogue is generated JSON read into memory; move to Drizzle + Supabase (docs/dev/06)
// when the admin import arrives. Only this folder changes.
import bullet from "./data/bullet-350-es-bs6.json";
import bulletUceEs from "./data/bullet-350-uce-es.json";
import bulletUceKs from "./data/bullet-350-uce-ks.json";
import classic350Bs3 from "./data/classic-350-bs3.json";
import classic350Dual from "./data/classic-350-bs6-dual-abs.json";
import classic350Single from "./data/classic-350-bs6-single-abs.json";
import classic350Uce from "./data/classic-350-uce.json";
import classic500 from "./data/classic-500-bs3.json";
import classic500Uce from "./data/classic-500-efi-uce.json";
import electraUce from "./data/electra-350-uce-es.json";
import gt650 from "./data/continental-gt-650-bs6.json";
import himalayanBs3 from "./data/himalayan-bs3.json";
import himalayanBs6 from "./data/himalayan-bs6.json";
import interceptor from "./data/interceptor-650-bs6.json";
import meteorFireball from "./data/meteor-350-fireball.json";
import meteorStellar from "./data/meteor-350-stellar.json";
import meteorSupernova from "./data/meteor-350-supernova.json";

import bullet350StdRetired from "./data/bullet-350-std.json";
import deluxeDlxRetired from "./data/deluxe-dlx.json";
import machismoMacRetired from "./data/machismo-mac.json";
import campusCamRetired from "./data/campus-cam.json";
import electra4sKsRetired from "./data/electra-4s-ks.json";
import electra4sEsRetired from "./data/electra-4s-es.json";
import electra5sKsRetired from "./data/electra-5s-ks.json";
import electra5sEsRetired from "./data/electra-5s-es.json";
import bullet500Retired from "./data/bullet-500.json";
import lightning500Retired from "./data/lightning-500.json";
import lightning535Retired from "./data/lightning-535.json";
import lightning535EsRetired from "./data/lightning-535-es.json";
import machismoA350Retired from "./data/machismo-a350.json";
import machismoA500Retired from "./data/machismo-a500.json";
import thunderbirdKsRetired from "./data/thunderbird-ks.json";
import thunderbirdEsRetired from "./data/thunderbird-es.json";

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
  "bullet-350-uce-ks": bulletUceKs,
  "bullet-350-uce-es": bulletUceEs,
  "electra-350-uce-es": electraUce,
  "classic-350-uce": classic350Uce,
  "classic-500-efi-uce": classic500Uce,
  "bullet-350-std": bullet350StdRetired,
  "deluxe-dlx": deluxeDlxRetired,
  "machismo-mac": machismoMacRetired,
  "campus-cam": campusCamRetired,
  "electra-4s-ks": electra4sKsRetired,
  "electra-4s-es": electra4sEsRetired,
  "electra-5s-ks": electra5sKsRetired,
  "electra-5s-es": electra5sEsRetired,
  "bullet-500": bullet500Retired,
  "lightning-500": lightning500Retired,
  "lightning-535": lightning535Retired,
  "lightning-535-es": lightning535EsRetired,
  "machismo-a350": machismoA350Retired,
  "machismo-a500": machismoA500Retired,
  "thunderbird-ks": thunderbirdKsRetired,
  "thunderbird-es": thunderbirdEsRetired,
} as unknown as Record<string, Book>;
