// Performance accessories: third-party products from five brand catalogues (owner's folder "accesories", 2026-12-21).
// Not parts-book parts: no part numbers, and the fitment engine does not see them. Every "fits" line is what the
// catalogue states; an empty list means the catalogue does not say, and the page tells the buyer to ask.
// No prices (the shop quotes). Pictures are the brands' own catalogue photos, cut out by tools/import_accessory_images.py
// (owner's call, 2026-12-21); a studio shot is cut out, a part the catalogue shows only on a bike keeps that photo, and a product with no picture shows the logo. Only Royal
// Enfield and universal products are listed for now; other makes' products wait for those makes' catalogues (docs/decisions/012-performance-accessories.md).

import pictures from "./images.json";

export const ACCESSORY_CATEGORY = "performance-accessories";

export type Brand = { id: string; name: string; kind: string };
/** "cutout": transparent studio shot of the part. "photo": the catalogue's picture of it mounted on a bike, kept as it is. */
export type AccessoryImage = { src: string; kind: "cutout" | "photo"; width: number; height: number };
export type Accessory = { id: string; brandId: string; name: string; kind?: string; finishes?: string[]; fits: string[]; details?: string; image?: AccessoryImage };

export const BRANDS: Brand[] = [
  { id: "red-rooster", name: "Red Rooster Performance", kind: "Exhaust systems" },
  { id: "rlz-carbon", name: "RLZ Carbon", kind: "Carbon fibre parts" },
  { id: "powertronic", name: "Powertronic", kind: "Plug-in ECU by Race Dynamics" },
  { id: "pro-spec", name: "Pro-Spec", kind: "Performance parts" },
  { id: "mototredz", name: "Mototredz", kind: "Covers and protectors" },
];

const BMP = ["Black", "Matte", "Polish"];
const rr = (id: string, name: string, finishes: string[], fits: string[]): Accessory => ({ id: `red-rooster-${id}`, brandId: "red-rooster", name, finishes, fits });
const GT_I = ["Interceptor 650", "Continental GT 650"];
const HIM_SCRAM = ["Himalayan", "Scram 411"];

// Pairings read from the rendered catalogue pages, not from text order.
const REDROOSTER: Accessory[] = [
  rr("atlas", "Atlas", BMP, ["Classic 650"]),
  rr("atlas-pro", "Atlas Pro", BMP, ["Classic 650"]),
  rr("orion", "RRP Orion", BMP, ["Guerrilla 450", "Himalayan 450"]),
  rr("header-pipe-himalayan-scram-411", "Header Pipe", ["Matte", "Polish"], HIM_SCRAM),
  rr("header-pipe-650", "Header Pipe", ["Polish"], GT_I),
  rr("stellar-header-pipe", "Stellar Header Pipe", ["Matte", "Black"], GT_I),
  rr("super-meteor-header-pipe", "Super Meteor Header Pipe", ["Polish"], ["Super Meteor 650"]),
  rr("vertex-pro", "Vertex Pro", BMP, ["Himalayan 450"]),
  rr("stellar-pro", "Stellar Pro", BMP, GT_I),
  rr("stellar-x", "Stellar X", BMP, ["Bear 650"]),
  rr("stellar", "Stellar", BMP, GT_I),
  rr("rumbler-ace", "Rumbler Ace", BMP, ["Classic Reborn 350", "Meteor 350", "Goan Classic", "Bullet 350 (2025)"]),
  rr("astral-pro", "Astral Pro", ["Black", "Polish"], ["Super Meteor 650"]),
  rr("astral", "Astral", ["Black", "Polish"], ["Super Meteor 650"]),
  rr("rumbler-max", "Rumbler Max", BMP, ["Hunter 350"]),
  rr("polestar", "Polestar", ["Black", "Polish"], ["Meteor 350"]),
  rr("polestar-pro", "Polestar Pro", ["Black", "Polish"], ["Meteor 350", "Goan Classic", "Bullet 350 (2025)"]),
  rr("rumbler", "Rumbler", BMP, ["Bullet 350", "Bullet 500", "Classic 350", "Classic 500", "Standard 350", "Standard 500", "Thunderbird"]),
  rr("rumbler-gt", "Rumbler GT", ["Matte"], ["Continental GT 535"]),
  rr("vertex", "Vertex", BMP, HIM_SCRAM),
];

const CARBON = "Pre-preg carbon fibre. Twill or plain weave, glossy or matte finish.";
const FORGED = "Forged carbon fibre, special edition.";
const rlz = (id: string, name: string, fits: string, details = CARBON): Accessory => ({ id: `rlz-carbon-${id}`, brandId: "rlz-carbon", name, fits: [fits], details });
const RLZ: Accessory[] = [
  rlz("interceptor-650-fuel-tank-cover", "Fuel Tank Cover", "Interceptor 650 2018+"),
  rlz("interceptor-650-heat-shield", "Heat Shield (LH & RH)", "Interceptor 650 2019+"),
  rlz("interceptor-650-heat-shield-forged", "Heat Shield (LH & RH), forged carbon", "Interceptor 650", FORGED),
  rlz("interceptor-650-heel-guard", "Heel Guard", "Interceptor 650"),
  rlz("interceptor-650-front-fender", "Front Fender", "Interceptor 650"),
  rlz("interceptor-650-manifold-covers", "Manifold Covers", "Interceptor 650"),
  rlz("interceptor-650-side-panels", "Side Panels", "Interceptor 650"),
  rlz("continental-gt-650-heat-shield", "Heat Shield", "Continental GT 650"),
  rlz("continental-gt-650-heat-shield-forged", "Heat Shield, forged carbon", "Continental GT 650", FORGED),
  rlz("continental-gt-650-front-fender", "Front Fender", "Continental GT 650"),
  rlz("himalayan-exhaust-cat-pipe-guard", "Exhaust Cat Pipe Guard", "Royal Enfield Himalayan"),
  rlz("himalayan-front-fender", "Front Fender", "Royal Enfield Himalayan"),
  rlz("himalayan-exhaust-guard", "Exhaust Guard", "Royal Enfield Himalayan"),
  rlz("himalayan-bend-pipe-guard", "Bend Pipe Guard", "Royal Enfield Himalayan"),
  rlz("himalayan-side-panels", "Side Panels", "Royal Enfield Himalayan"),
  rlz("himalayan-rear-fender", "Rear Fender", "Royal Enfield Himalayan"),
];

const NOT_STATED: string[] = [];
const ps = (id: string, name: string, kind: string, fits: string[], details?: string): Accessory => ({ id: `pro-spec-${id}`, brandId: "pro-spec", name, kind, fits, details });
const PROSPEC: Accessory[] = [
  ps("easy-clutch", "Easy Clutch", "Clutch lever assist", ["Short system: universal for all bikes", "Long system: Enfield 650 and a few more bikes, with OE cable length 1100 mm"]),
  ps("easy-ride", "Easy Ride", "Windshield extender", NOT_STATED),
  ps("easy-tags", "Easy Tags", "Camera, bottle holder and helmet lock mounts", ["Himalayan High (all versions)", "Himalayan Low (Pre 2020)", "Interceptor"], "Base unit for 16, 19, 22, 25 and 28 mm. High Way Footrest mount for 22, 25 and 28 mm pipe."),
  ps("easy-cruz", "Easy Cruz", "Friction throttle control, replaces bar end weights", NOT_STATED),
  ps("easy-park", "Easy Park", "Parking handle for adventure bikes", NOT_STATED, "Aluminium or steel."),
  ps("easy-brake", "Easy Brake", "Braking comfort and modulation", ["Triumph Tiger 800/1200", "Enfield Himalayan", "Enfield Interceptor", "Bajaj Dominar & NS", "KTM 390 ADV", "BMW GS 310"]),
];

const mt = (id: string, name: string, kind: string, fits: string[], details?: string): Accessory => ({ id: `mototredz-${id}`, brandId: "mototredz", name, kind, fits, details });
const MOTOTREDZ: Accessory[] = [
  mt("fork-seal-cover", "Fork Seal Cover", "Protects the fork seal and pipe", ["Universal fit, on USD and conventional forks"], "Neoprene fabric, water resistant and stretchable."),
  mt("mono-rear-shock-cover", "Mono Rear Shock Cover", "Protects the mono rear shock", ["Universal fit"], "Neoprene fabric, velcro hook and loop."),
  mt("tank-traction-pads", "Tank Traction Pads", "Protects the fuel tank", ["Bike-specific tailored shape (the catalogue does not list which bikes)"]),
  mt("speedo-screen-protector", "Speedo Screen Protector", "Protects the speedometer display and GPS screen", ["Custom fit (the catalogue does not list which bikes)"]),
  mt("speedo-protection-casing", "Speedo Protection Casing", "Protects the speedometer screen", NOT_STATED, "Colours: Black, White, Orange."),
  mt("tank-pads-universal", "Tank Pads Universal", "Protects the fuel tank", ["Universal"]),
  mt("fuel-cap-shield", "Fuel Cap Shield", "Protects the fuel cap", NOT_STATED, "Available in multiple designs."),
];

const POWERTRONIC: Accessory[] = [{
  id: "powertronic-ecu", brandId: "powertronic", name: "PowerTRONIC ECU", kind: "Plug-in piggyback ECU",
  fits: [
    "Continental GT 535 2013-2019", "Classic 500 - Twin Spark 2011-2017", "Classic 500 - Single Spark 2009-2021",
    "Thunderbird 500 (Twin Spark) 2009-2017", "Thunderbird 500 (Single Spark) 2017-2019", "Himalayan EFI 411 2017-2019",
    "Himalayan 411 EFI (BS6) (with choke) Type I 2020 & 2021", "Himalayan EFI 411 (BS6) (without choke) Type II 2021-2022",
    "Continental GT 650 2018-2020", "Interceptor 650 2018-2020", "Continental GT 650 2020-2022", "Interceptor 650 2020-2022",
    "Continental GT 650 2023-2024", "Interceptor 650 2023-2024", "Shotgun 650 2024", "Super Meteor 650 2023-2024 & 2025",
    "Bear 650 2025", "Classic 650 2025", "Scram 411 2022-2024", "Classic 350 2021-2025", "Meteor 350 2021-2025",
    "Scram 440 2025", "Guerrilla 450 2024-2025", "Himalayan 450 2023-2025", "Hunter 350 2021-2025", "Goan Classic 2024-2025",
  ],
}];

const PICTURES: Record<string, { file: string; kind: string; width: number; height: number }> = pictures;

export const ACCESSORIES: Accessory[] = [...REDROOSTER, ...RLZ, ...POWERTRONIC, ...PROSPEC, ...MOTOTREDZ].map((a) => {
  const p = PICTURES[a.id];
  return p ? { ...a, image: { src: p.file, kind: p.kind === "photo" ? "photo" : "cutout", width: p.width, height: p.height } } : a;
});

/** Brand, name and, when the catalogue names three bikes or fewer, those bikes: enough for the shop to tell products apart. */
export function accessoryLabel(a: Accessory): string {
  const brand = BRANDS.find((b) => b.id === a.brandId)?.name ?? "";
  return `${brand} ${a.name}${a.fits.length > 0 && a.fits.length <= 3 ? ` (${a.fits.join(", ")})` : ""}`.trim();
}

/** A prefilled WhatsApp message to the shop number: the product only, nothing about the buyer. */
export function priceRequestUrl(shopNumber: string, a: Accessory): string {
  return `https://wa.me/${shopNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`I'd like a price for ${accessoryLabel(a)}.`)}`;
}
