import { looksLikePartNo } from "../search";
import { ACCESSORIES, BRANDS, type Accessory } from ".";

// Words riders use -> words the catalogues use (same idea as the parts search).
const SYNONYMS: Record<string, string[]> = {
  silencer: ["exhaust"], muffler: ["exhaust"], mudguard: ["fender"], fender: ["mudguard"], tanki: ["tank"],
};
const CATEGORY_WORDS = /^(performance|accessor(y|ies))$/;
const SKIP = /^(performance|accessor(y|ies)|royal|enfield|for|the)$/; // bike and category words say nothing about a product

const tokens = (s: string) => ` ${s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join(" ")} `;

const index = ACCESSORIES.map((a) => {
  const brand = BRANDS.find((b) => b.id === a.brandId)!;
  return { a, title: tokens(`${brand.name} ${a.name}`), rest: tokens([brand.kind, a.kind, a.details, ...(a.finishes ?? []), ...a.fits].filter(Boolean).join(" ")) };
});

// a word matches the start of any word: "exhaust" finds "Exhaust systems", "guard" finds "Guards"
function score(e: (typeof index)[number], word: string): number {
  const options = [word, ...(SYNONYMS[word] ?? [])];
  if (word.length > 3 && word.endsWith("s")) options.push(word.slice(0, -1));
  for (const o of options) if (e.title.includes(` ${o}`)) return 2;
  for (const o of options) if (e.rest.includes(` ${o}`)) return 1;
  return 0;
}

/** Performance accessories for a search query: every word must match, name matches first. Part numbers never match. */
export function searchAccessories(query: string): Accessory[] {
  const q = query.trim().slice(0, 80);
  if (!q || looksLikePartNo(q)) return [];
  const all = q.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const words = all.filter((w) => !SKIP.test(w));
  if (!words.length) return all.some((w) => CATEGORY_WORDS.test(w)) ? ACCESSORIES : [];
  return index
    .map((e) => {
      const scores = words.map((w) => score(e, w));
      return { a: e.a, score: scores.every(Boolean) ? scores.reduce((x, y) => x + y, 0) : 0 };
    })
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score || x.a.name.localeCompare(y.a.name))
    .map((r) => r.a);
}
