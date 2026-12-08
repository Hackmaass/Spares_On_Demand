// docs/03-part-selection-flow.md §5. Fitment correctness beats everything: change only with tests.

/** `version`: the book lists several versions here and nothing we hold about the bike picks one. */
export type FitRow = { configId: string; colourId?: string; serialFrom?: number; serialTo?: number; version?: boolean };
export type BikeContext = { candidates: string[]; colourId?: string; vinSerial?: number };
export type FitState = "FITS" | "NO" | "CHECK" | "NOBIKE";
export type SplitAttr = "colour" | "frame_no" | "version" | "config";
export type Fitment = { state: FitState; splitAttr?: SplitAttr; fitsCount: number };
export type Supersession = { oldId: string; newId: string; backwardCompatible: boolean };

/** Own rows plus rows of older revisions, only where the newer part is confirmed to fit where the old one did. */
export function rowsFor(partId: string, rows: Map<string, FitRow[]>, supersessions: Supersession[]): FitRow[] {
  const inherited = supersessions
    .filter((s) => s.newId === partId && s.backwardCompatible)
    .flatMap((s) => rows.get(s.oldId) ?? []);
  return [...(rows.get(partId) ?? []), ...inherited];
}

type PerConfig = "YES" | "NO" | "colour" | "frame_no" | "version";

function evaluate(row: FitRow, bike: BikeContext): PerConfig {
  let unknown: PerConfig | null = null;
  if (row.colourId) {
    if (!bike.colourId) unknown = "colour";
    else if (row.colourId !== bike.colourId) return "NO";
  }
  if (row.serialFrom !== undefined || row.serialTo !== undefined) {
    const serial = bike.vinSerial;
    if (serial === undefined) unknown ??= "frame_no";
    else if (serial < (row.serialFrom ?? 0) || serial > (row.serialTo ?? Infinity)) return "NO";
  }
  if (row.version) unknown ??= "version";
  return unknown ?? "YES";
}

function forConfig(rows: FitRow[], configId: string, bike: BikeContext): PerConfig {
  const results = rows.filter((r) => r.configId === configId).map((r) => evaluate(r, bike));
  if (results.includes("YES")) return "YES";
  return results.find((r) => r !== "NO") ?? "NO";
}

export function fitment(rows: FitRow[], bike: BikeContext | null): Fitment {
  const fitsCount = new Set(rows.map((r) => r.configId)).size;
  if (!bike || bike.candidates.length === 0) return { state: "NOBIKE", fitsCount };

  const results = bike.candidates.map((c) => forConfig(rows, c, bike));
  if (results.every((r) => r === "YES")) return { state: "FITS", fitsCount };
  if (results.every((r) => r === "NO")) return { state: "NO", fitsCount };
  const splitAttr = (["colour", "frame_no", "version"] as const).find((a) => results.includes(a)) ?? "config";
  return { state: "CHECK", splitAttr, fitsCount };
}
