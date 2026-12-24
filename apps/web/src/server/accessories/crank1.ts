// CRANK1: brake pads, chains, sprockets, fork seals and oil filters come from crank1.json (tools/import_crank1.py reads the
// catalogues' fitment tables). Batteries and the charger are printed as pictures, so they are typed in here from the pages.
// Left out because the catalogues contradict themselves: the charger's input voltage (one page says 200-250 V and 100-125 V,
// two say 100-120 V) and its number of charging stages, and the sodium battery's cycle life, lifespan and temperature range.
import rows from "./crank1.json";
import { toFit, type Draft, type FitRow } from "./types";

type Row = { id: string; type: string; code: string; teeth?: number; links?: number[]; fits: string[][] };
type Series = Pick<Draft, "name" | "typeId" | "about" | "points"> & { kind: string; picture?: string };

const SERIES_PICTURE = "This is the catalogue's picture of the range. It doesn't show each part number, so shape and size can differ.";
const TWO_SETS = "One set is for one brake caliper. Where a bike needs two sets at the front, the fit list says so.";

const SERIES: Record<string, Series> = {
  "carbon-pads": {
    name: "Carbon brake pads", typeId: "brake-pads", kind: "Carbon series",
    about: ["Disc brake pads from CRANK1's carbon series. The friction material blends more than 20 ingredients, including carbon compounds and DuPont Kevlar fibres, and the catalogue gives it a working range of up to 500 °C.", `CRANK1 describes the series as smooth, quiet and easy on the disc. ${TWO_SETS}`],
    points: ["Carbon compounds and Kevlar fibres in the friction material", "Made to resist heat up to 500 °C", "Disc friendly, with low noise"],
  },
  "ceramic-pads": {
    name: "Ceramic brake pads", typeId: "brake-pads", kind: "Gold edition ceramic series",
    about: ["Disc brake pads from CRANK1's gold edition ceramic series, made with ceramic fibres and non-ferrous fillers.", `The catalogue positions them for everyday riding: less brake dust, quieter stops and a longer life than organic pads. ${TWO_SETS}`],
    points: ["Ceramic fibres with non-ferrous fillers", "Less dust and noise", "Lasts longer than an organic pad, says the catalogue"],
  },
  "sintered-pads": {
    name: "Sintered brake pads", typeId: "brake-pads", kind: "Sintered series",
    about: ["Disc brake pads from CRANK1's sintered series, the one its catalogue recommends for hard use: high heat, wet and muddy roads, touring and heavy loads.", `CRANK1 rates them up to 500 °C, with very little fade in hard riding or long braking from speed. ${TWO_SETS}`],
    points: ["Handles high heat with less fade", "Works in wet and mud", "Suits touring and heavy loads"],
  },
  chain: {
    name: "X-ring chain", typeId: "chains-sprockets", kind: "ZVM-X series, gold finish", picture: SERIES_PICTURE,
    about: ["A drive chain from CRANK1's ZVM-X series. X-ring seals hold the grease in and cut friction, so less power is lost between the sprockets, and the catalogue describes the chain as stretch resistant.", "Pitch and length both have to match your bike. The fit list gives the number of links for each one, so tell us your bike when you ask for the price."],
    points: ["X-ring seals", "Gold finish", "Resists stretch"],
  },
  "front-sprocket": {
    name: "Front sprocket", typeId: "chains-sprockets", kind: "Drive sprocket, gearbox side", picture: SERIES_PICTURE,
    about: ["A front sprocket from CRANK1, precision machined and heat treated for a longer life. The catalogue names C45 high-carbon steel and chromoly steel as the materials of the range.", "Self-cleaning grooves help push dirt out of the teeth. A worn sprocket wears a new chain quickly, so change both sprockets and the chain together."],
    points: ["Heat-treated steel", "Self-cleaning grooves", "Precision machined"],
  },
  "rear-sprocket": {
    name: "Rear sprocket", typeId: "chains-sprockets", kind: "Driven sprocket, wheel side", picture: SERIES_PICTURE,
    about: ["A rear sprocket from CRANK1, precision machined and heat treated for a longer life. The catalogue names C45 high-carbon steel and chromoly steel as the materials of the range.", "Self-cleaning grooves help push dirt out of the teeth. A worn sprocket wears a new chain quickly, so change both sprockets and the chain together."],
    points: ["Heat-treated steel", "Self-cleaning grooves", "Precision machined"],
  },
  "fork-seal": {
    name: "Fork oil seals (pair)", typeId: "fork-seals", kind: "FKM rubber", picture: SERIES_PICTURE,
    about: ["A pair of front fork oil seals, one for each leg. They keep the fork oil in, so replace them when you see oil on the fork tubes.", "CRANK1 makes them in FKM rubber, which its catalogue rates up to 205 °C. If you know the size of your old seal, send it to us: the brand can confirm the outer diameter, inner diameter and thickness."],
    points: ["Sold as a pair", "FKM rubber, rated up to 205 °C", "Works with modern fork oils"],
  },
  "dust-seal": {
    name: "Fork dust seals (pair)", typeId: "fork-seals", kind: "FKM rubber", picture: SERIES_PICTURE,
    about: ["A pair of front fork dust seals, one for each leg. They sit above the oil seals and keep dust, mud and water off them.", "CRANK1 makes them in FKM rubber, which its catalogue rates up to 205 °C. It is worth changing them with the oil seals, because the fork comes apart only once."],
    points: ["Sold as a pair", "FKM rubber, rated up to 205 °C", "Keeps dust and mud off the oil seal"],
  },
  "oil-filter": {
    name: "Oil filter", typeId: "oil-filters", kind: "Engine oil filter", picture: SERIES_PICTURE,
    about: ["An engine oil filter from CRANK1. The catalogue describes high-flow filter media that catches contaminants while the oil keeps moving, in a strong steel canister.", "It works with synthetic, semi-synthetic and conventional oils. Change it at the service interval your bike's maker recommends."],
    points: ["High-flow filter media", "Steel canister", "For synthetic, semi-synthetic and conventional oil"],
  },
};

const FROM_TABLES: Draft[] = (rows as Row[]).map((r) => {
  const { picture, ...series } = SERIES[r.type];
  const fits = r.fits.map((f) => toFit(f as FitRow));
  const chain = r.type === "chain";
  return {
    ...series, id: r.id, brandId: "crank1", fits,
    name: chain ? `${r.code} ${series.name}` : series.name,
    code: chain ? undefined : r.code,
    specs: [
      ...(chain ? [["Pitch", r.code], ["Lengths listed", `${r.links!.join(", ")} links`]] as [string, string][] : []),
      ...(r.teeth ? [["Teeth", String(r.teeth)]] as [string, string][] : []),
    ],
    pictureId: picture ? `crank1-${r.type === "dust-seal" || r.type === "fork-seal" ? "seal" : r.type}` : undefined,
    pictureNote: picture,
  };
});

// code, Ah at the 10-hour rate, cold cranking amps, size, weight in kg, the battery it replaces, terminals as seen in the picture, bikes
type Agm = [string, string, number, string, string, string, "left" | "right", FitRow[]];
const HD = "Harley-Davidson";
const AGM: Agm[] = [
  ["CB20L-BS", "20.5", 310, "175 × 88 × 154 mm", "6.12", "YTX20L-BS", "right", [
    [HD, "Breakout", "2015-2025"], [HD, "Breakout 1690", "2010-2025"], [HD, "Dyna Fat Bob", "2008-2025"], [HD, "Softail Fat Bob", "2008-2025"],
    [HD, "Fat Boy 107", "2018 onwards"], [HD, "Fat Boy 114", "2018 onwards"], [HD, "Night Rod", "2012-2015"], [HD, "Heritage Softail Classic", "2013-2025"],
    [HD, "Street Bob", "2012-2025"], [HD, "Dyna Super Glide Custom"], ["Honda", "Gold Wing", "2001 onwards"], ["Triumph", "Rocket 3 Storm", "2012-2018"],
    ["Triumph", "Thunderbird Storm", "2009-2018"], ["Triumph", "Tiger 1200 Rally Explorer"], ["Triumph", "Tiger 1200 GT Explorer"]]],
  ["CB16-BS", "16", 235, "150 × 87 × 161 mm", "5.43", "YTX16-BS", "left", [
    ["Triumph", "Tiger 800 XCA", "2014-2020"], ["Suzuki", "Intruder M1800R", "2008-2015"], ["BMW", "K 1600 Bagger", "2017-2018"]]],
  ["CB14L-BS", "14", 230, "151 × 88 × 146 mm", "4.83", "YTX14L-BS", "right", [
    [HD, "1200 Custom", "2010-2025"], [HD, "Sportster Forty Eight", "2012-2025"], [HD, "Sportster Iron 883", "2012-2025"], [HD, "Street 750", "2006-2025"],
    [HD, "Street Rod", "2011-2025"], [HD, "Sportster SuperLow", "2010-2025"], [HD, "Pan America", "2020-2025"]]],
  ["CB14-BS", "14", 230, "151 × 88 × 146 mm", "4.83", "YTX14-BS", "left", [
    ["Aprilia", "Caponord 1200", "2010-2017"], ["Aprilia", "Dorsoduro 1200", "2010-2017"], ["Aprilia", "SRV 850", "2015-2023"], ["BMW", "R 1250 GSA"],
    ["BMW", "F 650 GS", "2007-2012"], ["BMW", "R nineT", "2013-2022"], ["BMW", "F 800 GS Adventure", "2007-2024"], ["BMW", "F 800 GS", "2007-2018"],
    ["BMW", "R 1250 GS", "2019-2023"], ["BMW", "K 1300 R", "2009-2016"], ["Kawasaki", "Ninja ZX-14R ABS", "2006-2022"], ["Triumph", "Speed Triple 1200 RS", "2021 onwards"]]],
  ["CB14S", "11.9", 225, "150 × 87 × 111 mm", "3.65", "YTZ14S", "left", [
    ["BMW", "R 1200 GS Adventure", "2008-2022"], ["Honda", "Africa Twin", "2016-2017"], ["Suzuki", "Hayabusa GEN-3", "2021 onwards"], ["Yamaha", "Vmax", "2009-2020"],
    ["Benelli", "TNT 899"], ["Benelli", "TNT 1130", "2015-2017"], ["KTM", "1390 Super Duke R", "2024 onwards"], ["Triumph", "Tiger 900 Rally Pro", "2020 onwards"]]],
  ["CB12A-BS", "10.5", 180, "150 × 86 × 105 mm", "3.32", "YT12A-BS", "left", [
    ["Aprilia", "RSV4", "2017-2025"], ["Kawasaki", "Ninja 1000 ABS", "2014-2025"], ["Kawasaki", "Ninja 650", "2012-2025"], ["Kawasaki", "Z1000 ABS", "2014-2025"],
    ["Kawasaki", "Versys 1100", "2024 onwards"], ["Suzuki", "GSX-R750", "2000-2023"], ["Suzuki", "GSX-S750", "2015-2019"], ["Suzuki", "Hayabusa GEN-1", "1999-2007"]]],
  ["CB12B-BS", "10", 210, "150 × 69 × 130 mm", "3.23", "YT12B-BS", "left", [
    ["Ducati", "Monster 797", "2017-2025"], ["Ducati", "Monster 821", "2021-2025"], ["Ducati", "Multistrada 1200 S"], ["Ducati", "Multistrada 1260 S", "2010-2025"],
    ["Ducati", "Multistrada 950", "2017-2025"], ["Ducati", "SuperSport 950", "2017-2020"], ["Ducati", "Monster 795", "2012-2016"]]],
  ["CB12-BS", "12", 190, "150 × 86 × 131 mm", "3.91", "YTX12-BS", "left", [
    ["BMW", "F 750 GS", "2015-2025"], ["BMW", "F 850 GS", "2016-2025"], ["BMW", "F 900 R", "2020-2025"], ["BMW", "F 900 XR", "2020-2025"], ["BMW", "F 850 GS Adventure", "2019-2025"],
    ["Kawasaki", "Versys 650", "2008-2025"], ["Moto Morini", "X-Cape 650X"], ["Suzuki", "Hayabusa GEN-2", "2008-2020"], ["Suzuki", "V-Strom 650 XT", "2018-2024"],
    ["Triumph", "Bonneville T100", "2005-2025"], ["Triumph", "Street Twin", "2016-2025"], ["Triumph", "Thruxton 1200"], ["Triumph", "Thruxton 900", "2003-2025"],
    ["Triumph", "Street Scrambler 900", "2018"], ["Triumph", "Bonneville T120", "2016 onwards"]]],
  ["CB10S", "10.5", 180, "150 × 86 × 94 mm", "2.85", "YTZ10S", "left", [
    ["Benelli", "TNT 600i", "2010-2025"], ["BMW", "S 1000 R HP4", "2013 onwards"], ["BMW", "S 1000 RR", "2010-2025"], ["BMW", "S 1000 XR", "2010-2025"],
    ["Honda", "CB1000R", "2009-2025"], ["Honda", "CBR1000RR", "2004-2018"], ["Honda", "CBR650F"], ["Honda", "CBR650R", "2010-2025"], ["Honda", "XL750 Transalp"],
    ["Triumph", "Trident 660"], ["Triumph", "Street Triple 765RS", "2021 onwards"], ["Triumph", "Tiger Sport 660", "2022 onwards"], ["Triumph", "Daytona 675R", "2006-2025"],
    ["Kawasaki", "Ninja ZX-6R", "2019-2025"], ["Kawasaki", "Ninja 1000", "2010-2025"], ["Kawasaki", "Ninja 650 ABS", "2017-2025"], ["Kawasaki", "Ninja H2R", "2010-2025"],
    ["Kawasaki", "Versys 1000"], ["Kawasaki", "Vulcan S", "2010-2025"], ["Kawasaki", "Ninja ZX-4RR", "2024 onwards"], ["Kawasaki", "Ninja ZX-4R", "2023 onwards"],
    ["Kawasaki", "Ninja 400", "2018 onwards"], ["Suzuki", "Katana"]]],
  ["CB7B-BS", "7", 120, "150 × 65 × 94 mm", "2.23", "YT7B-BS", "left", [
    ["Ducati", "Panigale 1299 S", "2015-2025"], ["Ducati", "Hypermotard 950 SP", "2022-2025"], ["Ducati", "Panigale V4", "2018-2025"], ["Ducati", "Streetfighter V4", "2021-2025"],
    ["Ducati", "Streetfighter V4S"], ["Ducati", "SuperSport 950", "2021-2025"], ["Ducati", "Panigale 959", "2016-2025"], ["Ducati", "Panigale V2"],
    ["Ducati", "Panigale 899", "2015-2016"], ["Ducati", "Scrambler 800 Icon", "2023"], ["Triumph", "Daytona 675R", "2006-2025"]]],
  ["CB7S-BS", "6", 160, "113 × 70 × 105 mm", "2.1", "YTZ7S", "left", [
    ["Yamaha", "YZF-R1", "2019 onwards"], ["Yamaha", "YZF-R6", "2017-2021"]]],
];

const AGM_BATTERIES: Draft[] = AGM.map(([code, ah, cca, size, kg, replaces, positive, fits]) => ({
  id: `crank1-battery-${code.toLowerCase()}`, brandId: "crank1", typeId: "batteries", name: "AGM battery", code, kind: "Sealed 12 V starter battery",
  fits: fits.map(toFit),
  about: [
    `A sealed 12 V AGM starter battery with ${ah} Ah of capacity and ${cca} cold cranking amps. It comes activated from the factory, and the catalogue lists it as a replacement for the Yuasa ${replaces}.`,
    `Check three things against your old battery before you order: the size, the capacity and the side of the positive terminal. On this one the positive terminal is on the ${positive} when the terminals face you, as in the picture.`,
  ],
  points: ["Sealed and factory activated", `Replaces the Yuasa ${replaces}`, "1 year warranty from CRANK1"],
  specs: [["Voltage", "12 V"], ["Capacity", `${ah} Ah (10-hour rate)`], ["Cold cranking amps", `${cca} A`], ["Size (L × W × H)", `${size}, ± 2 mm`], ["Weight", `about ${kg} kg`], ["Positive terminal", positive === "left" ? "Left" : "Right"], ["Replaces", `Yuasa ${replaces}`]],
}));

const SODIUM: [string, string, number, string, string, "left" | "right"][] = [
  ["CRX10S", "7", 140, "150 × 87 × 93 mm", "1.38", "left"],
  ["CRX12-BS", "9", 180, "150 × 87 × 130 mm", "1.47", "left"],
  ["CRX14L-BS", "10.5", 210, "150 × 87 × 145 mm", "1.96", "right"],
  ["CRX16-BS", "13.5", 270, "150 × 87 × 161 mm", "2.06", "left"],
  ["CRX20L-BS", "18", 360, "177 × 88 × 155 mm", "2.67", "right"],
];
const SODIUM_BATTERIES: Draft[] = SODIUM.map(([code, ah, cca, size, kg, positive]) => ({
  id: `crank1-battery-${code.toLowerCase()}`, brandId: "crank1", typeId: "batteries", name: "Sodium-ion battery", code, kind: "Lightweight 12 V starter battery", fits: [],
  fitNote: "The catalogue gives sizes for this battery, not bikes. Match the size, capacity and terminal side to your old battery, or tell us your bike and we will check.",
  about: [
    `A 12 V sodium-ion starter battery with ${ah} Ah of capacity and ${cca} cold cranking amps. It weighs ${kg} kg, far less than a lead-acid battery of the same size.`,
    "It needs no maintenance, and CRANK1 says it recovers even after being run flat to 0 V and can be fully charged within an hour. The cells use no cobalt, nickel or rare earth metals.",
  ],
  points: ["Much lighter than lead-acid", "Recovers after a full discharge", "2 year warranty from CRANK1"],
  specs: [["Voltage", "12 V"], ["Capacity", `${ah} Ah`], ["Cold cranking amps", `${cca} A`], ["Size (L × W × H)", size], ["Weight", `${kg} kg`], ["Positive terminal", positive === "left" ? "Left" : "Right"]],
  pictureId: "crank1-sodium-battery",
  pictureNote: code === "CRX12-BS" ? undefined : "The picture shows the CRX12-BS from the same range. This model differs in size.",
}));

const CHARGER: Draft = {
  id: "crank1-charger-f3500", brandId: "crank1", typeId: "batteries", name: "Smart battery charger", code: "F3500", kind: "3.5 A charger for 6 V and 12 V batteries", fits: [], universal: true,
  fitNote: "Works with 6 V and 12 V lead-acid, 12 V AGM and 12 V lithium batteries, on any bike.",
  about: [
    "A 3.5 A smart charger that looks after 6 V and 12 V lead-acid batteries, 12 V AGM batteries and 12 V lithium batteries. It adjusts the charge as the battery fills and then holds it topped up, which suits a bike that stands for weeks at a time. A separate 12 V, 2 A repair mode is there for tired batteries.",
    "It comes with alligator clips, a ring terminal cable and a detachable connector, so you can leave the ring cable on the bike and plug in when you park. Ask us to confirm the mains input for India before you order: the catalogue pages don't agree on it.",
  ],
  points: ["Protects against short circuit, reverse connection, overheating and overload", "Clips, ring terminal cable and detachable connector in the box", "6 month warranty from CRANK1"],
  specs: [["Charging current", "3.5 A"], ["Battery types", "6 V and 12 V lead-acid, 12 V AGM, 12 V lithium"], ["Repair mode", "12 V, 2 A"], ["Size", "153 × 72 × 43 mm"], ["Cable", "2.6 m"], ["Works at", "0 to 40 °C"], ["Shell", "Flame-retardant ABS"]],
};

export const CRANK1: Draft[] = [...FROM_TABLES, ...AGM_BATTERIES, ...SODIUM_BATTERIES, CHARGER];
