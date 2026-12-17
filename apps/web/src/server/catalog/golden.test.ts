import { describe, expect, it } from "vitest";
import { CONFIGS } from "../bike/registry";
import {
  categoryOfSection, figureById, figuresFor, paintsFor, partByNumber, partFitment, parts, qtyOn, serviceBasket,
} from ".";

// PROVISIONAL golden set: read off the parts books by the importer, NOT yet checked by a mechanic
// (docs/dev/09 §1). Replace with the mechanic's 50 pairs before launch.
// the bikes read from the two combined books (tools/import_combined.py)
const BOOKS_COMBINED = [
  "bullet-350-uce-ks", "bullet-350-uce-es", "electra-350-uce-es", "classic-350-uce", "classic-500-efi-uce",
  "bullet-350-std", "deluxe-dlx", "machismo-mac", "campus-cam", "electra-4s-ks", "electra-4s-es", "electra-5s-ks", "electra-5s-es",
  "bullet-500", "lightning-500", "lightning-535", "lightning-535-es", "machismo-a350", "machismo-a500", "thunderbird-ks", "thunderbird-es",
];
const GT = "continental-gt-650-bs6";
const INT = "interceptor-650-bs6";
const FIREBALL = "meteor-350-fireball";
const GOLDEN: [partNo: string, configId: string, paint: string | undefined, expected: string][] = [
  ["575139/F", GT, undefined, "FITS"],
  ["575139/F", INT, undefined, "FITS"],
  ["575139/F", "classic-350-bs3", undefined, "NO"],
  ["575139/F", FIREBALL, undefined, "NO"],
  ["148053/E", GT, undefined, "FITS"],
  ["148053/E", INT, undefined, "FITS"],
  ["RAB00082/A", GT, "black-magic", "FITS"],
  ["148719", GT, "black-magic", "FITS"],
  ["148719", GT, "ice-queen", "NO"],
  ["148719", GT, undefined, "CHECK"],
  ["148719", INT, undefined, "NO"],
  ["148720", GT, "ventura-blue", "FITS"],
  ["148722", GT, "mister-clean", "NO"],
  ["148723", GT, "mister-clean", "FITS"],
  ["148721", GT, undefined, "CHECK"],
  ["RAK00628/A", FIREBALL, undefined, "CHECK"],
  // right paint, but the book splits it again by customised name badge
  ["RAK00628/A", FIREBALL, "fireball-black", "CHECK"],
  ["RAK00628/A", FIREBALL, "fireball-red", "NO"],
  ["RAK00908/A", FIREBALL, "fireball-black", "CHECK"],
  ["RAK00628/A", GT, undefined, "NO"],
  // listed by the book, but its own text names another bike
  ["888113", "classic-350-bs3", undefined, "CHECK"],
  ["888113", "classic-500-bs3", undefined, "FITS"],
  ["888237", "classic-350-bs3", undefined, "CHECK"],
  ["KLH00001", "himalayan-bs6", undefined, "CHECK"],
  // headed "BSIV" in the BS6 book and listed nowhere else, against one also listed in the BS6 gearbox table
  ["576133/B", "himalayan-bs6", undefined, "CHECK"],
  ["888469", "himalayan-bs6", undefined, "FITS"],
  ["RLX00455/A", GT, undefined, "CHECK"], // "BS_IV" silencer inside the BS6 book
  ["888115", "bullet-350-es-bs6", undefined, "CHECK"],
  // UCE 2015 book, read off its rendered pages: p41 (01-55), p99 (02-50), p319 (09-40). One part number per bike column
  ["859034", "bullet-350-uce-ks", undefined, "FITS"],
  ["859034", "electra-350-uce-es", undefined, "FITS"],
  ["859034", "classic-350-uce", undefined, "FITS"],
  ["859034", "classic-500-efi-uce", undefined, "NO"], // the 500 has its own head, 859036
  ["859036", "classic-500-efi-uce", undefined, "FITS"],
  ["859036", "classic-350-uce", undefined, "NO"],
  ["888106", "bullet-350-uce-es", undefined, "FITS"],
  ["888106", "classic-500-efi-uce", undefined, "FITS"],
  ["888111", "classic-500-efi-uce", undefined, "NO"], // 350cc valve kit; the 500 uses 888113
  ["888113", "classic-500-efi-uce", undefined, "FITS"],
  ["873083", "classic-500-efi-uce", undefined, "CHECK"], // Desert Storm air filter box: 500 only, and colour-specific
  ["873083", "classic-350-uce", undefined, "NO"],
  ["320678", "electra-350-uce-es", undefined, "CHECK"], // Dark Silver touch-up paint, listed under Electra only; colour-specific
  ["320678", "bullet-350-uce-ks", undefined, "NO"],
  // Retired-models book, read off rendered p62 (02-25 Crank Shaft Assembly): a bullet under every model the part fits
  ["140118/6", "campus-cam", undefined, "FITS"], // key 21 fits all 16 columns
  ["140118/6", "thunderbird-es", undefined, "FITS"],
  ["140011/4", "bullet-350-std", undefined, "FITS"], // key 22 stops at Lightning 535 ES
  ["140011/4", "lightning-535-es", undefined, "FITS"],
  ["140011/4", "machismo-a350", undefined, "NO"],
  ["140011/4", "thunderbird-es", undefined, "NO"],
  ["570193/B", "machismo-a350", undefined, "FITS"], // key 23: Machismo A350, A500 and both Thunderbirds only
  ["570193/B", "machismo-a500", undefined, "FITS"],
  ["570193/B", "thunderbird-ks", undefined, "FITS"],
  ["570193/B", "bullet-350-std", undefined, "NO"],
  ["570193/B", "electra-4s-es", undefined, "NO"],
  ["570193/B", "lightning-535-es", undefined, "NO"],
  ["502042/A", "thunderbird-ks", undefined, "CHECK"], // key 28 is a different shaft per model; this one's text says "Thunderbird 05-KS", a narrower variant than the column
  ["502042/A", "thunderbird-es", undefined, "NO"],
  ["502001/A", "thunderbird-es", undefined, "FITS"],
  ["502001/A", "thunderbird-ks", undefined, "NO"],
  ["500214F", "thunderbird-ks", undefined, "CHECK"], // "Drive shaft - T1": text names a variant the columns do not
  ["500214F", "thunderbird-es", undefined, "NO"],
];

describe("fitment golden set", () => {
  it.each(GOLDEN)("%s on %s with paint %s is %s", (no, configId, colourId, expected) => {
    expect(partFitment(partByNumber(no)!, { candidates: [configId], colourId }).state).toBe(expected);
  });
  it("makes no claim with no bike saved", () => {
    expect(partFitment(partByNumber("148720")!, null).state).toBe("NOBIKE");
  });
});

describe("imported books", () => {
  it("lists every bike of the UCE and retired-models books once, with its own number of sections", () => {
    const ids = CONFIGS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => BOOKS_COMBINED.includes(id))).toHaveLength(21);
  });
  it("keeps the UCE book's withdrawn (greyed) number out of the catalogue", () => {
    expect(partByNumber("571108/A")).toBeUndefined(); // 01-55 key A10, printed light grey under Classic 500 EFI
  });
  it("holds one book per bike", () => {
    for (const c of CONFIGS) expect(figuresFor(c.id).length, c.id).toBeGreaterThan(30);
  });
  it("files every section of every book under a category", () => {
    const unmapped = CONFIGS.flatMap((c) => figuresFor(c.id).filter((f) => !categoryOfSection(f.title)).map((f) => `${c.id}: ${f.title}`));
    expect(unmapped).toEqual([]);
  });
  it("gives every section a row and a unique id within its book", () => {
    for (const c of CONFIGS) {
      const figures = figuresFor(c.id);
      expect(figures.filter((f) => !f.items.length).map((f) => f.title), c.id).toEqual([]);
      expect(new Set(figures.map((f) => f.id)).size, c.id).toBe(figures.length);
    }
  });
  it("holds what the GT 650 book holds", () => {
    expect(figuresFor(GT)).toHaveLength(40);
    expect(figuresFor(GT).flatMap((f) => f.items)).toHaveLength(984);
    expect(new Set(figuresFor(GT).flatMap((f) => f.items.map((i) => i.partNo).filter(Boolean))).size).toBe(843);
  });
  it("did not glue footnote digits onto part numbers", () => {
    for (const no of ["594703/A", "594551", "141093", "586032/B"]) expect(partByNumber(no), no).toBeDefined();
    expect(partByNumber("594703/A1")).toBeUndefined();
    expect(partByNumber("5945515")).toBeUndefined();
  });
  it("keeps rows aligned: number, name and quantity belong together", () => {
    const abs = figureById(GT, "abs")!.items;
    expect(abs.find((i) => i.key === "15")).toMatchObject({ partNo: "148601/A", desc: "BRACKET, REAR ABS HOSE", qty: 1 });
    expect(abs.find((i) => i.key === "40")).toMatchObject({ partNo: "500355" });
  });
  it("files a table printed on the next section's first page under its own section", () => {
    const seat = figuresFor("himalayan-bs3").find((f) => f.title === "Rider and Pillion Seat")!;
    expect(seat.items.map((i) => i.partNo)).toContain("587819/E");
    expect(seat.items).toHaveLength(5);
  });
  it("has no two spellings of one part number", () => {
    const seen = new Map<string, string>();
    const clashes = parts.flatMap((p) => {
      const key = p.partNo.toUpperCase().replace(/[\s\-/._]/g, "");
      const other = seen.get(key);
      seen.set(key, p.partNo);
      return other ? [`${other} / ${p.partNo}`] : [];
    });
    expect(clashes).toEqual([]);
  });
  it("writes paint names as names", () => {
    expect(partByNumber("148720")!.name).toContain("Ventura Blue");
  });
  it("gives every part a unique page address", () => {
    expect(new Set(parts.map((p) => p.slug)).size).toBe(parts.length);
  });
  it("reads quantity from the bike's own book", () => {
    expect(qtyOn(partByNumber("575139/F")!, GT)).toBe(1);
    expect(qtyOn(partByNumber("575139/F")!)).toBe(1);
  });
  it("offers paints only where a book names them", () => {
    expect(paintsFor(GT).map((p) => p.id)).toEqual(["black-magic", "dr-mayhem", "ice-queen", "mister-clean", "ventura-blue"]);
    expect(paintsFor(INT)).toHaveLength(6);
    expect(paintsFor(FIREBALL)).toHaveLength(7);
    expect(paintsFor("classic-500-bs3")).toEqual([]);
  });
  it("offers a service kit only to a bike whose book lists every item", () => {
    expect(serviceBasket(GT)).toHaveLength(6);
    expect(serviceBasket("classic-350-bs3")).toEqual([]);
  });
});
