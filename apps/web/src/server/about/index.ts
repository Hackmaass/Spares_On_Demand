// The photos on /about. A slot without `src` shows a placeholder that says what shot to supply.
// To publish one: put the file in apps/web/public/about/ and set src to "/about/<file>". Blur number plates and faces first (privacy rule 6).
export type AboutPhoto = { id: string; tag: string; alt: string; ask: string; src?: string };

export const ABOUT_PHOTOS: AboutPhoto[] = [
  { id: "front", tag: "The shop", alt: "The Spares on Demand shop front", ask: "Shop front in daylight, whole signboard in frame" },
  { id: "bench", tag: "On the bench", alt: "A bike being worked on in the shop", ask: "A bike or part being worked on. No number plates, no faces" },
  { id: "counter", tag: "The counter", alt: "The parts counter", ask: "The counter, or someone handing over a part" },
  { id: "shelves", tag: "In stock", alt: "Boxed parts on the shelves", ask: "Boxed parts on the shelves, labels readable" },
  { id: "team", tag: "The people", alt: "The people who run the shop", ask: "You or the team at work, with their OK" },
];

/** The page is indexed, in the sitemap and linked from the footer only once every slot holds a real photo. */
export const ABOUT_READY = ABOUT_PHOTOS.every((p) => !!p.src);
