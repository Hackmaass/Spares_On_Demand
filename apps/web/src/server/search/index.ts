// docs/dev/05 §3, in memory. shortcut: linear scan over a few thousand parts; use Postgres FTS with the database.
import { categoryById, notes, parts, partByNumber, type Note, type Part } from "../catalog";

export const normalisePartNo = (s: string) => s.toUpperCase().replace(/[\s\-/._]/g, "");
const baseOf = (partNo: string) => normalisePartNo(partNo.split(/[/_]/)[0]);
const PART_QUERY = /^([A-Z]{0,3}\d{5,8}|AP2LA\d{3})([A-Z]\d?|\d)?$/;

export const looksLikePartNo = (q: string) => PART_QUERY.test(normalisePartNo(q));

// Words riders use -> words the book uses. Grow this from zero-result searches.
const SYNONYMS: Record<string, string[]> = {
  tanki: ["fuel tank"], silencer: ["muffler", "exhaust"], muffler: ["silencer", "exhaust"],
  blinker: ["trafficator"], indicator: ["trafficator"], self: ["starter"], mirror: ["mirror"],
  tyre: ["tyre"], tire: ["tyre"], pads: ["pads"], pad: ["pad"], headlight: ["headlamp"],
  taillight: ["tail lamp"], filter: ["filter"], oil: ["oil"], plate: ["plate"], bulb: ["bulb"],
  sprocket: ["sprocket"], lever: ["lever"], sparkplug: ["spark plug"], plug: ["plug"],
  mudguard: ["mudguard", "fender"], fender: ["mudguard"], speedo: ["speedometer", "speedo"],
  meter: ["speedometer"], guard: ["guard"], disc: ["disc"], cable: ["cable"], seat: ["seat"],
};

const haystacks = new Map(
  parts.map((p) => [p, `${p.catalogueName} ${p.name} ${p.categoryIds.map((c) => categoryById(c)!.name).join(" ")}`.toUpperCase()]),
);

function matchesWord(p: Part, word: string): number {
  const name = p.catalogueName.toUpperCase();
  const options = [word, ...(SYNONYMS[word.toLowerCase()] ?? [])].map((w) => w.toUpperCase());
  const singular = word.length > 3 && word.toUpperCase().endsWith("S") ? [word.slice(0, -1).toUpperCase()] : [];
  for (const o of [...options, ...singular]) {
    if (name.includes(o)) return 2;
    if (haystacks.get(p)!.includes(o)) return 1;
  }
  return 0;
}

// the saved bike already says which model: model words in a query must not exclude every part
const MODEL_WORDS = /\b(royal|enfield|bullet|es|classic|continental|conti|gt|interceptor|int|himalayan|meteor|fireball|stellar|supernova|350|500|650|bs\s*(3|4|6|iii|iv|vi))\b/gi;

/** `note`: the query is a number the book only mentions in a footnote about a listed part. */
export type SearchResult = { parts: Part[]; exact?: Part; note?: Note };

export function search(query: string): SearchResult {
  const q = query.trim().slice(0, 80);
  if (!q) return { parts: [] };

  if (looksLikePartNo(q)) {
    const norm = normalisePartNo(q);
    const full = parts.filter((p) => normalisePartNo(p.partNo) === norm);
    const hits = full.length ? full : parts.filter((p) => baseOf(p.partNo) === norm);
    if (!hits.length) {
      // newer or interchangeable numbers aren't sold as such: show the listed part and quote the book
      const is = (no: string) => normalisePartNo(no) === norm || baseOf(no) === norm;
      for (const note of notes) {
        const listed = is(note.from) ? partByNumber(note.to) : is(note.to) ? partByNumber(note.from) : undefined;
        if (listed) return { parts: [listed], note };
      }
    }
    if (hits.length) return { parts: hits, exact: hits.length === 1 ? hits[0] : undefined };
    return { parts: parts.filter((p) => normalisePartNo(p.partNo).startsWith(norm)) };
  }

  const words = q.replace(MODEL_WORDS, " ").split(/[^A-Za-z0-9]+/).filter((w) => w.length > 1);
  if (!words.length) return { parts: [] };
  const scored = parts
    .map((p) => {
      const scores = words.map((w) => matchesWord(p, w));
      return { p, score: scores.every(Boolean) ? scores.reduce((a, b) => a + b, 0) : 0 };
    })
    .filter((s) => s.score > 0)
    // hardware last: a rider searching "brake" wants the part, not its screw
    .sort((a, b) => b.score - a.score || hardware(a.p) - hardware(b.p) || a.p.name.localeCompare(b.p.name));
  return { parts: scored.map((s) => s.p) };
}

const hardware = (p: Part) => (/\b(SCREW|BOLT|WASHER|NUT|CLIP|GROMMET|DOWEL)\b/i.test(p.catalogueName) ? 1 : 0);
