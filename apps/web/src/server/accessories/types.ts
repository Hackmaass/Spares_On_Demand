export type TypeId = "brake-pads" | "chains-sprockets" | "fork-seals" | "oil-filters" | "batteries" | "exhausts" | "carbon-parts" | "engine-tuning" | "controls-mounts" | "covers-protectors";
/** One bike as a brand's catalogue names it. `note`: where the part goes or which length, when the catalogue says. */
export type Fit = { make: string; model: string; years?: string; note?: string };
export type FitRow = [make: string, model: string, years?: string, note?: string];

/** "cutout": the part on the plain tile colour. "photo": the catalogue's picture with its own background, kept as it is. */
export type AccessoryImage = { src: string; kind: "cutout" | "photo"; width: number; height: number };
export type Accessory = {
  id: string; brandId: string; typeId: TypeId; name: string;
  /** the brand's part number, when it has one */
  code?: string;
  kind?: string; finishes?: string[];
  fits: Fit[];
  /** made for any bike: listed under every make */
  universal?: true;
  /** what the catalogue says about fit in words, when it is not a list of bikes */
  fitNote?: string;
  /** one line for the card's description, search results and Google */
  summary: string;
  /** the write-up: paragraphs, then short points */
  about: string[]; points?: string[];
  specs?: [label: string, value: string][];
  image?: AccessoryImage;
  /** set when the picture is shared by a range, with the note that says so */
  pictureId?: string; pictureNote?: string;
};

/** A product as its catalogue gives it, before the shared one-line summary and the picture are added (index.ts). */
export type Draft = Omit<Accessory, "summary" | "image">;

export const toFit = ([make, model, years, note]: FitRow): Fit => ({ make, model, ...(years && { years }), ...(note && { note }) });
export const fitText = (f: Fit) => [f.make, f.model, f.years].filter(Boolean).join(" ");

/** Fits grouped by make, makes with the most bikes first. */
export function byMake(fits: Fit[]): [make: string, fits: Fit[]][] {
  const makes = new Map<string, Fit[]>();
  for (const f of fits) makes.set(f.make, [...(makes.get(f.make) ?? []), f]);
  return [...makes].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}

/** "KTM", "KTM and Honda", "KTM, Honda and 3 more". */
export function listOf(names: string[], max = 3): string {
  if (names.length <= 1) return names[0] ?? "";
  const extra = names.length - max;
  if (extra > 0) return `${names.slice(0, max).join(", ")} and ${extra} more`;
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
