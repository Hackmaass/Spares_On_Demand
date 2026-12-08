// How a parts book says "there is more than one version of this". Anything caught here can never read as
// a plain "Fits" (CLAUDE.md: fitment correctness beats everything). Change only with tests.
import { configById, type Config } from "../bike/registry";
import type { FitRow } from "../fitment";

export type Section = {
  id: string;
  title: string;
  raw?: string; // the book's own heading, which can name a model the cleaned title drops
  items: { key: string; partNo: string | null; desc: string; remarks?: string | null }[];
};
export type Paint = { id: string; name: string };

const TYPED = /\b(old|new) type\b/i;
// remarks that limit a row to some bikes: "Applicable only for…", "…without customised Name Badge",
// "Order Journal Bearings wrt to Crankshaft code", chassis ranges
const CONDITION = /\b(applicable|only|without|customi[sz]ed|chassis|engine no|up ?to|onwards|old type|new type|wrt|code)\b/i;
const REPAIR_SIZE = /\b(over|under)\s?size\b/i; // fits only an engine machined to that size (docs/07)

// A book sometimes lists another bike's item ("BSIV" kits in the Himalayan BS6 book, a 500cc kit in a 350 book).
const MODEL_NAMES: [prefix: string, pattern: RegExp][] = [
  ["bullet", /\bbullet\b|\bbu\.|\bb\s?(350|500)\b/i],
  ["classic", /\bclassic\b|\bcl?(350|500)\b/i],
  ["thunderbird", /\bthunderbird\b|\btb[\s-]?(350|500)\b/i],
  ["electra", /\belectra\b/i],
  ["himalayan", /\bhimalayan\b/i],
  ["meteor", /\bmeteor\b/i],
  ["interceptor", /\binterceptor\b/i],
  ["continental-gt", /\bcont(inental)?\s?gt\b/i],
];
const DISPLACEMENT = /(?:\b(?:classic|bullet|tb|cl|c|b|uce|j)[\s-]?|\bengine\s?)(350|500|650)(?!\d)|(?<![\d.x])(350|500|650)\s?cc\b/gi;
const EMISSION = /\bbs[\s-]?(iii|iv|vi|3|4|6)(?![a-z0-9])/gi;
const STAGE: Record<string, string> = { iii: "BS3", "3": "BS3", iv: "BS4", "4": "BS4", vi: "BS6", "6": "BS6" };

/** True when the text names models, engine sizes or emission stages and none of them is this bike's. */
export function namesAnotherBike(text: string, bike: Pick<Config, "modelId" | "emission">): boolean {
  const t = text.replace(/_/g, " ");
  const elsewhere = (named: string[], own: string | undefined) => named.length > 0 && !!own && !named.includes(own);
  const models = MODEL_NAMES.filter(([, pattern]) => pattern.test(t)).map(([prefix]) => prefix);
  const sizes = [...t.matchAll(DISPLACEMENT)].map((m) => m[1] ?? m[2]);
  const stages = [...t.matchAll(EMISSION)].map((m) => STAGE[m[1].toLowerCase()]);
  return (
    elsewhere(models, MODEL_NAMES.find(([prefix]) => bike.modelId.startsWith(prefix))?.[0]) ||
    // a model id without a size (Himalayan, 411 cc) matches none of the sizes above
    elsewhere(sizes, bike.modelId.match(/\d{3}$/)?.[0] ?? "other") ||
    elsewhere(stages, bike.emission)
  );
}

/** Sections that are alternatives of each other share a family: "Caliper (BBI)" and "Caliper (Old Type - P)". */
export const family = (title: string) =>
  /^fuel tank\b/i.test(title)
    ? "fuel tank"
    : title
        .toLowerCase()
        .replace(/\(.*?\)/g, " ")
        .replace(/\b(old|new) type\b.*$/, " ")
        .replace(/\b(spokes?|alloy)\b/g, " ")
        .replace(/\s+/g, " ")
        .trim();

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The paint a tank section is for: in its title (650s) or in its first row's description (Meteor). */
function paintName(section: Section): string | null {
  const fromTitle = section.title.match(/^Fuel Tank (?!Assembly\b)(.+)$/i)?.[1];
  if (fromTitle) return fromTitle;
  const fromRow = section.items[0]?.desc.match(/STICKER\s*[-,]?\s*(.+)$/i)?.[1];
  return fromRow ? paintCase(fromRow) : null;
}

/** "STELLAR PURE BLACK-BCB" -> "Stellar Pure Black-BCB": paint names are names; the book's finish codes stay capital. */
const paintCase = (raw: string) =>
  raw.trim().toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/-\s?(Bcb|Cb|Sb)\b/g, (code) => code.toUpperCase());

/** Paint choices of one book: section id -> paint. Empty unless every tank section names a different paint. */
export function paintSections(sections: Section[]): Map<string, Paint> {
  const tanks = sections.filter((s) => family(s.title) === "fuel tank");
  const named = tanks.flatMap((s) => {
    const name = paintName(s);
    return name ? [[s.id, { id: slug(name), name }] as const] : [];
  });
  const distinct = new Set(named.map(([, p]) => p.id)).size;
  return tanks.length > 1 && distinct === tanks.length ? new Map(named) : new Map();
}

/** One fit row per place the book lists a part: partNo -> [{ figureId, key, row }]. */
export function placements(configId: string, sections: Section[]) {
  const paints = paintSections(sections);
  const bike = configById(configId);
  const families = new Map<string, Section[]>();
  for (const s of sections) families.set(family(s.title), [...(families.get(family(s.title)) ?? []), s]);
  const has = (s: Section, partNo: string) => s.items.some((i) => i.partNo === partNo);

  const out = new Map<string, { figureId: string; key: string; row: FitRow }[]>();
  for (const section of sections) {
    const siblings = families.get(family(section.title))!;
    for (const item of section.items) {
      const { partNo, key } = item;
      if (!partNo) continue;
      const onKey = new Set(section.items.filter((i) => i.key === key && i.partNo).map((i) => i.partNo));
      // in every version of the section means it does not matter which one the bike has
      const shared = siblings.length > 1 && siblings.every((s) => has(s, partNo));
      const oneOfSeveral = siblings.length > 1 ? !shared : TYPED.test(section.title);
      const colourId = oneOfSeveral ? paints.get(section.id)?.id : undefined;
      // judged one text at a time: a heading naming this bike must not cancel a part name naming another
      const foreign = !!bike && [section.raw ?? section.title, item.desc, item.remarks ?? ""].some((text) => namesAnotherBike(text, bike));
      const version =
        foreign || onKey.size > 1 || CONDITION.test(item.remarks ?? "") || REPAIR_SIZE.test(item.desc) || (oneOfSeveral && !colourId);
      const row: FitRow = { configId, ...(colourId && { colourId }), ...(version && { version }) };
      out.set(partNo, [...(out.get(partNo) ?? []), { figureId: section.id, key, row }]);
    }
  }
  return out;
}
