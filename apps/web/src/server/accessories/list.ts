// Finding accessories by bike and by type. "Fits" here means the brand's catalogue lists the bike, never our own fitment check.
import { ACCESSORIES, byMake, TYPES, type Accessory, type Fit, type TypeId } from ".";

export const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

// each bike's name split once: a search asks about every bike in the list, for every word
const split = new Map(ACCESSORIES.flatMap((a) => a.fits.map((f) => [f, words(`${f.make} ${f.model}`)] as const)));

/** Bike names are written many ways ("ZX-10R", "zx10r", "390 Duke", "Duke 390"): word order and hyphens don't matter, numbers and single letters match whole. */
function fitHas(fit: Fit, word: string): boolean {
  const tokens = split.get(fit)!;
  const whole = word.length === 1 || /\d$/.test(word);
  const same = (t: string) => (whole ? t === word : t.startsWith(word));
  if (tokens.some(same)) return true;
  // joined spelling: a run of whole tokens ("zx" + "10r"), so "r1" never finds an R 1250
  return tokens.some((t, i) => word.startsWith(t) && tokens.slice(i + 1).some((_, n) => same(tokens.slice(i, i + n + 2).join(""))));
}
/** The bikes in the list that match every word: "duke 390" never pairs a Duke 125 with an RC 390. */
export const fitsMatching = (a: Accessory, bikeWords: string[]) => a.fits.filter((f) => fitHasAll(f, bikeWords));

/** Riders also split what the catalogue joins ("CB 350" for CB350, "CBR 650 R" for CBR650R), so up to three words may stand for one. */
const fitHasAll = (fit: Fit, bikeWords: string[]): boolean =>
  !bikeWords.length || [1, 2, 3].some((n) => n <= bikeWords.length && fitHas(fit, bikeWords.slice(0, n).join("")) && fitHasAll(fit, bikeWords.slice(n)));

export const MAKES = byMake(ACCESSORIES.flatMap((a) => a.fits)).map(([make]) => make).sort((a, b) => a.localeCompare(b));

/** The model names the catalogues use for one make, for suggestions while typing. */
export const modelsOf = (make: string) => [...new Set(ACCESSORIES.flatMap((a) => a.fits.filter((f) => f.make === make).map((f) => f.model)))].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

/** `matched`: the listed bikes the filter found, all of them when no bike is asked for. */
export type Listed = { a: Accessory; matched: Fit[] };
export type AccessoryFilter = { type?: TypeId; make?: string; model?: string };

/** Unknown values are dropped, so an old or edited link still shows a list. */
export function readFilter(query: Record<string, unknown>): AccessoryFilter {
  const text = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 60) : "");
  return {
    type: TYPES.find((t) => t.id === text(query.type))?.id,
    make: MAKES.find((m) => m === text(query.make)),
    model: text(query.model) || undefined,
  };
}

/** Accessories by type, in shop order. Universal products belong to every bike, after the ones that name it. */
export function listAccessories({ type, make, model }: AccessoryFilter): { type: (typeof TYPES)[number]; items: Listed[] }[] {
  const bikeWords = words(model ?? "");
  const any = !make && !bikeWords.length;
  const found = ACCESSORIES.filter((a) => !type || a.typeId === type).flatMap((a): Listed[] => {
    if (any) return [{ a, matched: a.fits }];
    const matched = fitsMatching(a, bikeWords).filter((f) => !make || f.make === make);
    return matched.length || a.universal ? [{ a, matched }] : [];
  });
  return TYPES.map((t) => ({ type: t, items: found.filter((l) => l.a.typeId === t.id).sort((x, y) => (any ? 0 : Number(!x.matched.length) - Number(!y.matched.length))) })).filter((g) => g.items.length > 0);
}

/** Other products listed for the same bikes, most bikes in common first (the same pads in another material, the chain for that sprocket). */
export function relatedAccessories(a: Accessory, count = 4): Accessory[] {
  const key = (f: Fit) => `${f.make}|${f.model}`;
  const mine = new Set(a.fits.map(key));
  return ACCESSORIES.filter((o) => o.id !== a.id)
    .map((o) => ({ o, shared: new Set(o.fits.map(key).filter((k) => mine.has(k))).size }))
    .filter((r) => r.shared > 0)
    .sort((x, y) => y.shared - x.shared || x.o.fits.length - y.o.fits.length)
    .slice(0, count).map((r) => r.o);
}
