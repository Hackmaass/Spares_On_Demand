// Performance accessories: third-party products from the brands' own catalogues (owner's folder "accesories"), for every make of bike
// (docs/decisions/019-accessories-all-makes.md). Not parts-book parts: the fitment engine does not see them. Every fit is what the
// catalogue states; no fits and no note means the catalogue does not say, and the page tells the buyer to ask.
// No prices (the shop quotes). The write-ups use only what the catalogues say, plus plain facts about what a part does.
// Pictures are the catalogues' own, made by tools/import_accessory_images.py; a product with none shows the logo.

import { RLZ } from "./carbon";
import { CRANK1 } from "./crank1";
import pictures from "./images.json";
import powertronic from "./powertronic.json";
import { byMake, fitText, listOf, toFit, type Accessory, type Draft, type FitRow, type TypeId } from "./types";

export { byMake, fitText, listOf } from "./types";
export type { Accessory, AccessoryImage, Fit, TypeId } from "./types";

export const ACCESSORY_CATEGORY = "performance-accessories";

export type Brand = { id: string; name: string; kind: string };
export const BRANDS: Brand[] = [
  { id: "crank1", name: "CRANK1", kind: "Brakes, drive, batteries and service parts" },
  { id: "red-rooster", name: "Red Rooster Performance", kind: "Exhaust systems" },
  { id: "rlz-carbon", name: "RLZ Carbon", kind: "Carbon fibre parts" },
  { id: "powertronic", name: "Powertronic", kind: "Plug-in ECU by Race Dynamics" },
  { id: "pro-spec", name: "Pro-Spec", kind: "Performance parts" },
  { id: "mototredz", name: "Mototredz", kind: "Covers and protectors" },
];

/** What a rider shops by. `cover`: the product whose picture stands for the type. */
export const TYPES: { id: TypeId; name: string; cover: string }[] = [
  { id: "brake-pads", name: "Brake pads", cover: "crank1-sintered-pads-cb902" },
  { id: "chains-sprockets", name: "Chains and sprockets", cover: "crank1-chain-525" },
  { id: "batteries", name: "Batteries and charger", cover: "crank1-battery-crx12-bs" },
  { id: "exhausts", name: "Exhausts", cover: "red-rooster-vertex" },
  { id: "carbon-parts", name: "Carbon fibre parts", cover: "rlz-carbon-z900-front-fender" },
  { id: "oil-filters", name: "Oil filters", cover: "crank1-oil-filter-cpo-138" },
  { id: "fork-seals", name: "Fork and dust seals", cover: "crank1-fork-seal-cpf-109" },
  { id: "engine-tuning", name: "Engine tuning", cover: "powertronic-ecu" },
  { id: "controls-mounts", name: "Controls and mounts", cover: "pro-spec-easy-clutch" },
  { id: "covers-protectors", name: "Covers and protectors", cover: "mototredz-tank-traction-pads" },
];

// ---- Red Rooster Performance. Which exhaust fits which bike was read from the rendered pages, not from text order.
const BMP = ["Black", "Matte", "Polish"], BP = ["Black", "Polish"];
const RE = "Royal Enfield";
const re = (...models: string[]): FitRow[] => models.map((m) => [RE, m]);
const CARE = "Red Rooster asks you to keep harsh chemical cleaners off it, because they discolour the surface, and to check that the fasteners are tight every 6 months or at each service.";
const FINISH: Record<string, string> = { Black: "black", Matte: "matte", Polish: "polished" };
const rr = (id: string, name: string, finishes: string[], fits: FitRow[], header = false): Draft => {
  const bikes = listOf(byMake(fits.map(toFit)).map(([make, list]) => `${make} ${listOf(list.map((f) => f.model), 9)}`), 9);
  const shown = FINISH[finishes.includes("Black") ? "Black" : finishes[0]];
  return {
    id: `red-rooster-${id}`, brandId: "red-rooster", typeId: "exhausts", name, kind: header ? "Exhaust header pipe" : "Performance exhaust", finishes, fits: fits.map(toFit),
    about: [
      `${header ? "The header pipe carries the exhaust gas from the engine to the silencer. This one is" : "A performance exhaust"} from Red Rooster Performance in Bengaluru, designed for the ${bikes}.`,
      `${finishes.length > 1 ? `It comes in ${listOf(finishes.map((f) => FINISH[f]))} finishes, and the picture shows the ${shown} one. Tell us which you want when you ask for the price.` : `It comes in a ${shown} finish.`} ${CARE}`,
    ],
    points: [`Designed for ${fits.length === 1 ? `the ${fits[0][1]}` : `${fits.length} models`}`, finishes.length > 1 ? `${finishes.length} finishes` : `${finishes[0]} finish`],
  };
};
const GT_I = re("Interceptor 650", "Continental GT 650");
const HIM_SCRAM = re("Himalayan", "Scram 411");
const REDROOSTER: Draft[] = [
  rr("atlas", "Atlas", BMP, re("Classic 650")),
  rr("atlas-pro", "Atlas Pro", BMP, re("Classic 650")),
  rr("orion", "RRP Orion", BMP, re("Guerrilla 450", "Himalayan 450")),
  rr("header-pipe-himalayan-scram-411", "Header Pipe", ["Matte", "Polish"], HIM_SCRAM, true),
  rr("header-pipe-650", "Header Pipe", ["Polish"], GT_I, true),
  rr("stellar-header-pipe", "Stellar Header Pipe", ["Matte", "Black"], GT_I, true),
  rr("super-meteor-header-pipe", "Super Meteor Header Pipe", ["Polish"], re("Super Meteor 650"), true),
  rr("vertex-pro", "Vertex Pro", BMP, re("Himalayan 450")),
  rr("stellar-pro", "Stellar Pro", BMP, GT_I),
  rr("stellar-x", "Stellar X", BMP, re("Bear 650")),
  rr("stellar", "Stellar", BMP, GT_I),
  rr("rumbler-ace", "Rumbler Ace", BMP, re("Classic Reborn 350", "Meteor 350", "Goan Classic", "Bullet 350 (2025)")),
  rr("astral-pro", "Astral Pro", BP, re("Super Meteor 650")),
  rr("astral", "Astral", BP, re("Super Meteor 650")),
  rr("rumbler-max", "Rumbler Max", BMP, re("Hunter 350")),
  rr("polestar", "Polestar", BP, re("Meteor 350")),
  rr("polestar-pro", "Polestar Pro", BP, re("Meteor 350", "Goan Classic", "Bullet 350 (2025)")),
  rr("rumbler", "Rumbler", BMP, re("Bullet 350", "Bullet 500", "Classic 350", "Classic 500", "Standard 350", "Standard 500", "Thunderbird")),
  rr("rumbler-gt", "Rumbler GT", ["Matte"], re("Continental GT 535")),
  rr("vertex", "Vertex", BMP, HIM_SCRAM),
  rr("blaze", "RRP Blaze", BMP, [["Triumph", "Speed 400"], ["Triumph", "Speed T4"], ["Triumph", "Scrambler 400 X"]]),
  rr("altair", "Altair", BMP, [["Bajaj", "Dominar 400"], ["Bajaj", "Dominar 250"]]),
  rr("polaris-200", "Polaris 200", BMP, [["Hero", "Xpulse 200"]]),
  rr("polaris", "Polaris", BMP, [["Hero", "Xpulse 210"]]),
  rr("pegasus", "Pegasus", BP, [["Honda", "H'ness CB350"]]),
  rr("pegasus-rs", "Pegasus RS", BP, [["Honda", "CB350RS"]]),
  rr("celesta", "Celesta", BP, [["Jawa", "Classic"], ["Jawa", "42"], ["Yezdi", "Roadster"]]),
  rr("celesta-pro", "Celesta Pro", BP, [["Jawa", "Classic"], ["Jawa", "42"], ["Jawa", "42 FJ"], ["Yezdi", "Roadster"]]),
  rr("celesta-max", "Celesta Max", BMP, [["Jawa", "42 Bobber"]]),
  rr("galactic", "Galactic", ["Matte"], [["KTM", "250 Duke"], ["KTM", "390 Duke"], ["KTM", "RC 390"], ["KTM", "250 Adventure"], ["KTM", "390 Adventure"]]),
  rr("galactic-duke-390-2025", "Galactic", ["Matte"], [["KTM", "390 Duke", "2025"]]),
  rr("luna", "Luna", ["Matte"], [["Yamaha", "Aerox 155"]]),
];

// ---- Powertronic (powertronic.json: the price list's model table, without its prices)
const POWERTRONIC: Draft[] = [{
  id: "powertronic-ecu", brandId: "powertronic", typeId: "engine-tuning", name: "PowerTRONIC ECU", kind: "Plug-in piggyback ECU", fits: (powertronic as FitRow[]).map(toFit),
  about: [
    "A small computer that plugs in alongside your bike's own ECU and takes control of how fuel is injected and when it is ignited. It is made by Race Dynamics, who calibrate it for each motorcycle and say it draws out more power while making the bike more responsive and refined.",
    "It is matched to the exact model and year, so tell us both when you ask for the price. A map switch and a quickshifter are also sold for it.",
  ],
  points: ["Controls fuel and ignition", "Calibrated for each motorcycle", "Plugs in, and works with the bike's own ECU"],
}];

// ---- Pro-Spec
const ps = (d: Omit<Draft, "brandId" | "typeId">): Draft => ({ brandId: "pro-spec", typeId: "controls-mounts", ...d, id: `pro-spec-${d.id}` });
const PROSPEC: Draft[] = [
  ps({ id: "easy-clutch", name: "Easy Clutch", kind: "Clutch lever assist", fits: [], universal: true,
    fitNote: "Short system: universal for all bikes. Long system: Enfield 650 and a few more bikes with a stock cable length of 1100 mm.",
    about: ["Cuts the effort of pulling the clutch by 40 to 50%, by Pro-Spec's figures, which you notice most in slow city traffic. It is designed and made in India for Indian riding.", "The lever turns on a needle roller bearing with a heat-treated fulcrum and low-friction PTFE washers. There are two versions, short and long, and a newer one for bikes under 500 cc: tell us your bike and we will match it."],
    points: ["40 to 50% less clutch effort, says Pro-Spec", "Needle roller bearing and hardened pin", "Short and long versions"] }),
  ps({ id: "easy-ride", name: "Easy Ride", kind: "Windshield extender", fits: [],
    about: ["An add-on screen that sits above your windshield with a small gap between the two. Pro-Spec explains that the gap lets a little air flow up, which reduces the vacuum behind the screen and forms a curtain of wind in front of you.", "The catalogue doesn't list bikes for it, so send us your bike's name and a photo of its windshield."],
    points: ["Adds height to your existing windshield", "Air gap reduces the vacuum behind the screen"] }),
  ps({ id: "easy-tags", name: "Easy Tags", kind: "Camera, bottle holder and helmet lock mounts", fits: [[RE, "Himalayan High (all versions)"], [RE, "Himalayan Low (Pre 2020)"], [RE, "Interceptor"]].map((f) => toFit(f as FitRow)),
    about: ["One mounting system for the things you carry: a camera, a bottle holder, a helmet lock and other extras. A base unit clamps to the bar or pipe and the mount you need goes on top.", "There is also a highway footrest mount for pipes of 22, 25 and 28 mm. Measure the pipe before you ask for the price, so we can quote the right size."],
    points: ["Mounts for a camera, bottle holder and helmet lock", "Base units in five sizes"],
    specs: [["Base unit sizes", "16, 19, 22, 25 and 28 mm"], ["Highway footrest mount", "22, 25 and 28 mm pipe"]] }),
  ps({ id: "easy-cruz", name: "Easy Cruz", kind: "Friction throttle control, replaces bar end weights", fits: [],
    about: ["A simple mechanical throttle control. Friction holds the throttle where you set it, so your right hand can relax on a long, open road. It replaces the original bar end weight and is made to weigh about the same.", "It is not an electronic cruise control: it doesn't hold a speed or let go when you brake. Pro-Spec makes clear that the rider is responsible for using it safely."],
    points: ["Fully mechanical, with no wiring", "Direct replacement for the bar end weight"] }),
  ps({ id: "easy-park", name: "Easy Park", kind: "Parking handle for adventure bikes", fits: [],
    about: ["A handle that gives you something solid to hold when you push, turn or lift a heavy adventure bike into its parking spot.", "It comes in aluminium or steel. The catalogue doesn't list bikes for it, so ask us about yours."],
    points: ["Makes a parked adventure bike easier to move", "Aluminium or steel"], specs: [["Material", "Aluminium or steel"]] }),
  ps({ id: "easy-brake", name: "Easy Brake", kind: "Braking comfort and modulation", fits: ([["Triumph", "Tiger 800/1200"], [RE, "Himalayan"], [RE, "Interceptor"], ["Bajaj", "Dominar"], ["Bajaj", "NS"], ["KTM", "390 Adventure"], ["BMW", "G 310 GS"]] as FitRow[]).map(toFit),
    about: ["Made for comfortable braking in city traffic, and for finer control of the brake when you ride off-road and on trails with an adventure bike.", "Pro-Spec's catalogue has no picture of this one yet. Tell us your bike when you ask for the price."],
    points: ["Comfortable braking in the city", "Easier to modulate off-road"] }),
];

// ---- Mototredz
const mt = (d: Omit<Draft, "brandId" | "typeId">): Draft => ({ brandId: "mototredz", typeId: "covers-protectors", ...d, id: `mototredz-${d.id}` });
const MOTOTREDZ: Draft[] = [
  mt({ id: "fork-seal-cover", name: "Fork Seal Cover", kind: "Protects the fork seal and pipe", fits: [], universal: true, fitNote: "Universal fit, on USD and conventional forks.",
    about: ["A stretchable neoprene sleeve that keeps dust, mud and water off the fork pipe and its seal, so both last longer.", "It goes on without taking the fork apart and is easy to clean. It fits upside-down and conventional forks."],
    points: ["Water-resistant, stretchable neoprene", "No need to dismantle the fork", "Universal fit"], specs: [["Material", "Neoprene"]] }),
  mt({ id: "mono-rear-shock-cover", name: "Mono Rear Shock Cover", kind: "Protects the mono rear shock", fits: [], universal: true, fitNote: "Universal fit.",
    about: ["A wrap-around neoprene cover that keeps the dirt thrown up by the rear wheel off your mono shock. It has a soft lining inside and a heat-resistant patch.", "It closes with velcro, so you can take it off, wash it and put it back."],
    points: ["Water-resistant neoprene with a soft lining", "Heat-resistant patch", "Removable, washable and reusable"], specs: [["Material", "Neoprene"], ["Fixing", "Velcro hook and loop"]] }),
  mt({ id: "tank-traction-pads", name: "Tank Traction Pads", kind: "Protects the fuel tank", fits: [], fitNote: "Cut to shape for each bike. The catalogue doesn't list which bikes, so tell us yours.",
    about: ["Pads for the sides of the tank that give your knees something to grip. They stop you sliding forward under braking and keep knee guards and jeans from scratching the paint.", "Each set is cut to the shape of the bike and sticks on with double-sided adhesive tape. The material is light, flexible and UV resistant."],
    points: ["More grip under braking", "Stops scratches from knee guards and jeans", "UV-resistant material"], specs: [["Fixing", "Double-sided adhesive tape"]] }),
  mt({ id: "speedo-screen-protector", name: "Speedo Screen Protector", kind: "Protects the speedometer display and GPS screen", fits: [], fitNote: "Cut to fit each display. The catalogue doesn't list which bikes, so tell us yours.",
    about: ["A clear film for the speedometer or GPS screen that takes the scratches, dust and sun instead of the display.", "It is waterproof and resists fingerprints, and the brand says it also hides light scratches that are already there."],
    points: ["Clear, scratch resistant and waterproof", "Resists fingerprints", "Easy to install"] }),
  mt({ id: "speedo-protection-casing", name: "Speedo Protection Casing", kind: "Protects the speedometer screen", finishes: ["Black", "White", "Orange"], fits: [],
    about: ["A light casing that fits around the speedometer and protects the screen from knocks and scratches.", "It comes off easily for cleaning and is made in black, white and orange. The catalogue doesn't list bikes for it, so ask us about yours."],
    points: ["Lightweight", "Easy to fit and remove", "Three colours"] }),
  mt({ id: "tank-pads-universal", name: "Tank Pads Universal", kind: "Protects the fuel tank", fits: [], universal: true, fitNote: "Universal.",
    about: ["A stick-on pad for the top of the tank that protects the paint from belts, zips and scuffs.", "It is flexible enough to follow the curve of the tank, resists sun and weather, and comes in several designs. Ask us for the designs in stock."],
    points: ["UV and weather resistant", "Strong adhesive backing", "Several designs"] }),
  mt({ id: "fuel-cap-shield", name: "Fuel Cap Shield", kind: "Protects the fuel cap", fits: [],
    about: ["A stick-on shield that keeps scratches, fuel stains and corrosion off the fuel cap, and dresses up the area around it.", "It resists sun and water and comes in several designs. The catalogue doesn't list bikes for it, so tell us yours and we will check the shape."],
    points: ["UV and water resistant", "Several designs"] }),
];

/** "KTM, Honda, BMW and 4 more makes", "Honda and KTM bikes", or the one bike by name. */
export function listedFor(a: Draft): string {
  if (a.fits.length === 1) return fitText(a.fits[0]);
  const makes = byMake(a.fits).map(([make]) => make);
  return `${listOf(makes)} ${makes.length > 3 ? "makes" : "bikes"}`;
}
const lowerFirst = (t: string) => (/^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

const PICTURES: Record<string, { file: string; kind: string; width: number; height: number }> = pictures;

export const ACCESSORIES: Accessory[] = [...CRANK1, ...REDROOSTER, ...RLZ, ...POWERTRONIC, ...PROSPEC, ...MOTOTREDZ].map((a) => {
  const p = PICTURES[a.pictureId ?? a.id];
  return {
    ...a,
    summary: `${a.name}${a.code ? ` ${a.code}` : ""}${a.kind ? `, ${lowerFirst(a.kind)}` : ""}.${a.fits.length ? ` Listed for ${listedFor(a)}.` : ""}`,
    ...(p && { image: { src: p.file, kind: p.kind === "photo" ? "photo" : "cutout", width: p.width, height: p.height } as const }),
  };
});

const byId = new Map(ACCESSORIES.map((a) => [a.id, a]));
export const accessoryById = (id: string) => byId.get(id);
export const brandOf = (a: Accessory) => BRANDS.find((b) => b.id === a.brandId)!;
export const typeOf = (a: Accessory) => TYPES.find((t) => t.id === a.typeId)!;

/** Brand, name and part number, or the bikes when there is no number and three or fewer: enough for the shop to tell products apart. */
export function accessoryLabel(a: Accessory): string {
  const bikes = !a.code && a.fits.length > 0 && a.fits.length <= 3 ? ` (${a.fits.map(fitText).join(", ")})` : "";
  return `${brandOf(a).name} ${a.name}${a.code ? ` ${a.code}` : ""}${bikes}`;
}

/** A prefilled WhatsApp message to the shop number: the product only, nothing about the buyer. */
export function priceRequestUrl(shopNumber: string, a: Accessory): string {
  return `https://wa.me/${shopNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`I'd like a price for ${accessoryLabel(a)}.`)}`;
}
