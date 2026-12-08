import type { BikeContext } from "../fitment";

// One bike for now: the only catalogue we hold. Add a config only together with its parts book.
export const GT650 = {
  id: "continental-gt-650-bs6",
  model: "Continental GT 650",
  label: "Continental GT 650 · BS6",
  spec: [
    ["Engine", "648 cc parallel twin"],
    ["Emission", "BS6"],
    ["Fuel system", "Electronic fuel injection"],
    ["Brakes", "Disc front and rear, ABS"],
    ["Wheels", '18" spoked'],
  ] as const,
};

/** Tank paint options exactly as the parts book names them. */
export const COLOURS = [
  { id: "black-magic", name: "Black Magic", swatch: "#141416" },
  { id: "dr-mayhem", name: "DR Mayhem", swatch: "#2f3b36" },
  { id: "ice-queen", name: "Ice Queen", swatch: "#e6e8ec" },
  { id: "mister-clean", name: "Mister Clean", swatch: "#b9bec6" },
  { id: "ventura-blue", name: "Ventura Blue", swatch: "#1f5fa8" },
] as const;

export type ColourId = (typeof COLOURS)[number]["id"];

export const isColourId = (v: unknown): v is ColourId => COLOURS.some((c) => c.id === v);
export const colourName = (id: string) => COLOURS.find((c) => c.id === id)?.name ?? id;

export type SavedBike = { configId: typeof GT650.id; colourId?: ColourId };

/** Parses the garage cookie. Anything unexpected means "no bike", never a guess. */
export function parseSavedBike(raw: string | undefined): SavedBike | null {
  if (!raw) return null;
  const [configId, colour] = raw.split(".");
  if (configId !== GT650.id) return null;
  return { configId: GT650.id, colourId: isColourId(colour) ? colour : undefined };
}

export const serialiseBike = (b: SavedBike) => (b.colourId ? `${b.configId}.${b.colourId}` : b.configId);

export const bikeContext = (b: SavedBike | null): BikeContext | null =>
  b ? { candidates: [b.configId], colourId: b.colourId } : null;
