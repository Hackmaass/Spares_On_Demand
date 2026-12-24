import { looksLikePartNo, normalisePartNo } from "../search";
import { ACCESSORIES, brandOf, typeOf } from ".";
import { fitsMatching, words, type Listed } from "./list";

// Words riders use -> words the catalogues use (same idea as the parts search).
const SYNONYMS: Record<string, string[]> = {
  silencer: ["exhaust"], muffler: ["exhaust"], mudguard: ["fender"], fender: ["mudguard"], tanki: ["tank"], brakepads: ["pads"], battery: ["batteries"],
};
const CATEGORY_WORDS = /^(performance|accessor(y|ies))$/;
const SKIP = /^(performance|accessor(y|ies)|for|the|a)$/; // category words say nothing about a product

const tokens = (s: string) => ` ${words(s).join(" ")} `;

const index = ACCESSORIES.map((a) => ({
  a, title: tokens(`${brandOf(a).name} ${a.name}`), code: tokens(a.code ?? ""),
  rest: tokens([typeOf(a).name, a.kind, ...(a.finishes ?? []), ...(a.specs ?? []).flat()].filter(Boolean).join(" ")),
}));

// a word matches the start of any word: "exhaust" finds "Exhaust systems", "guard" finds "Guards"
function score(e: (typeof index)[number], word: string): number {
  if (word.length === 1) return e.title.includes(` ${word} `) ? 2 : 0; // "Stellar X", or part of a bike's name ("R 15")
  // the start of a part number needs letters and digits: "cb" and "350" on their own are a Honda, not pad CB181 or seal 55-125
  if (/^[a-z]+\d/.test(word) && e.code.includes(` ${word}`)) return 2;
  const options = [word, ...(SYNONYMS[word] ?? [])];
  if (word.length > 3 && word.endsWith("s")) options.push(word.slice(0, -1));
  for (const o of options) if (e.title.includes(` ${o}`)) return 2;
  // a bare number is a bike or a part number, not a size or a weight in the specs
  if (!/^\d+$/.test(word)) for (const o of options) if (e.rest.includes(` ${o}`)) return 1;
  return 0;
}

/** Performance accessories for a search query. Words the product itself doesn't answer must all name one bike it is listed for: `matched`. */
export function searchAccessories(query: string): Listed[] {
  const q = query.trim().slice(0, 80);
  if (!q) return [];
  const code = normalisePartNo(q);
  const exact = ACCESSORIES.filter((a) => a.code && normalisePartNo(a.code) === code);
  if (exact.length) return exact.map((a) => ({ a, matched: [] }));
  if (looksLikePartNo(q)) return []; // a Royal Enfield part number
  const all = words(q);
  const asked = all.filter((w) => !SKIP.test(w));
  if (!asked.length) return all.some((w) => CATEGORY_WORDS.test(w)) ? ACCESSORIES.map((a) => ({ a, matched: [] })) : [];
  return index
    .flatMap((e) => {
      const scores = asked.map((w) => score(e, w));
      const bikeWords = asked.filter((_, i) => !scores[i]);
      const matched = bikeWords.length ? fitsMatching(e.a, bikeWords) : [];
      if (bikeWords.length && !matched.length) return [];
      return [{ a: e.a, matched, score: scores.reduce((x, y) => x + y, 0) }];
    })
    .sort((x, y) => y.score - x.score || x.a.name.localeCompare(y.a.name))
    .map(({ a, matched }) => ({ a, matched }));
}
