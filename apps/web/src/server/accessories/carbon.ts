// RLZ Carbon catalogue, December 2025. Captions and pictures were paired from the rendered pages (the text order is scrambled).
import type { Draft, Fit } from "./types";

type Spec = { id: string; name: string; job: string; mount?: "bolts" | "tape" | "spacers"; forged?: boolean; fitNote?: string };
const MOUNT = { bolts: "The bike's own bolts", tape: "Adhesive or double-sided tape", spacers: "Spacers in the pack and the bike's own bolts" };

/** The parts of one bike. `job`: what the part does or covers, in a rider's words. */
function bike(slug: string, fits: Fit[], parts: Spec[]): Draft[] {
  const label = `${fits[0].make} ${fits.map((f) => f.model).join(" and ")}`;
  return parts.map(({ id, name, job, mount = "bolts", forged, fitNote }) => ({
    id: `rlz-carbon-${slug}-${id}`, brandId: "rlz-carbon", typeId: "carbon-parts", name, kind: forged ? "Forged carbon fibre, special edition" : "Pre-preg carbon fibre", fits, fitNote,
    about: [
      `${job} Made by RLZ Carbon for the ${label}.`,
      forged
        ? `This is the special edition in forged carbon: chopped fibres pressed together, so every piece has its own marbled pattern. It is held on with ${MOUNT[mount].charAt(0).toLowerCase()}${MOUNT[mount].slice(1)}.`
        : `RLZ makes its parts by hand in India from pre-preg carbon fibre, which comes with the resin already in the cloth. You choose a twill or plain weave and a glossy or matte surface: tell us which when you ask for the price. It is held on with ${MOUNT[mount].charAt(0).toLowerCase()}${MOUNT[mount].slice(1)}.`,
    ],
    points: [forged ? "Forged carbon, special edition" : "Real pre-preg carbon fibre", ...(forged ? [] : ["Twill or plain weave, glossy or matte"]), mount === "tape" ? "Goes on without drilling" : "Uses the bike's own bolts"],
    specs: [["Material", forged ? "Forged carbon fibre" : "Pre-preg carbon fibre"], ...(forged ? [] : [["Weave", "Twill or plain"], ["Surface", "Glossy or matte"]] as [string, string][]), ["Mounting", MOUNT[mount]]],
  }));
}

const on = (make: string, model: string, years?: string): Fit => ({ make, model, ...(years && { years }) });
const JOB = {
  fender: "Covers the front wheel and keeps spray and stones off the radiator, forks and rider.",
  hugger: "Sits close over the rear wheel and keeps road spray off the shock and the underside of the seat.",
  hugChain: "One piece that sits close over the rear wheel and covers the top run of the chain.",
  heel: "Keep your boots off the swing arm and frame, and stop them marking the paint.",
  chain: "Covers the top run of the chain and keeps chain lube off the wheel and swing arm.",
  belly: "Closes in the bottom of the fairing under the engine.",
  tankSides: "Cover the sides of the tank where your knees grip and rub.",
  cowl: "Replaces the look of the pillion seat with a solo tail.",
  tail: "The bodywork around the tail of the bike.",
  clutch: "Fits over the clutch side engine cover and takes the scrapes in its place.",
  magnet: "Fits over the magneto side engine cover and takes the scrapes in its place.",
  frame: "Cover the frame rails where boots and knees wear the finish.",
  tank: "Goes over the fuel tank and protects the paint from belts, zips and tank bags.",
};

const RE = "Royal Enfield";
const S1000_NOTE = "The catalogue also shows this part in its sections for newer S 1000 RR models. If yours is a 2023 or later bike, ask us to confirm first.";
const S1000_BOTH = "The catalogue also shows this part in its sections for newer S 1000 RR models and the S 1000 R. If yours is one of those, ask us to confirm first.";
const RR_20 = [on("BMW", "S 1000 RR", "2020-2022")], RR_20_ON = [on("BMW", "S 1000 RR", "2020 onwards")], RR_15 = [on("BMW", "S 1000 RR", "2015-2018")];
const PANIGALE = [on("Ducati", "Panigale 899"), on("Ducati", "Panigale 959")];
const PANIGALE_ALL = [...PANIGALE, on("Ducati", "Panigale 1199"), on("Ducati", "Panigale 1299")];
const ZX6R = [on("Kawasaki", "Ninja ZX-6R", "2019 onwards")], ZX6R_19 = [on("Kawasaki", "Ninja ZX-6R", "2019-2023")];
const COVERS: Spec[] = [{ id: "magnet-cover-protector", name: "Magnet cover protector", job: JOB.magnet }, { id: "clutch-cover-protector", name: "Clutch cover protector", job: JOB.clutch }];

export const RLZ: Draft[] = [
  ...bike("interceptor-650", [on(RE, "Interceptor 650", "2018 onwards")], [{ id: "fuel-tank-cover", name: "Fuel Tank Cover", job: JOB.tank, mount: "tape" }]),
  ...bike("interceptor-650", [on(RE, "Interceptor 650", "2019 onwards")], [{ id: "heat-shield", name: "Heat Shield (LH & RH)", job: "A left and right pair that keeps the heat of the exhaust away from your legs.", mount: "spacers" }]),
  ...bike("interceptor-650", [on(RE, "Interceptor 650")], [
    { id: "heat-shield-forged", name: "Heat Shield (LH & RH), forged carbon", job: "A left and right pair that keeps the heat of the exhaust away from your legs.", mount: "spacers", forged: true },
    { id: "heel-guard", name: "Heel Guard", job: "Keeps your boot off the frame and exhaust side of the bike." },
    { id: "front-fender", name: "Front Fender", job: "A carbon replacement for the front mudguard." },
    { id: "manifold-covers", name: "Manifold Covers", job: "Dress the intake side of the twin-cylinder engine in carbon." },
    { id: "side-panels", name: "Side Panels", job: "Replace the look of the plain side panels under the seat." },
  ]),
  ...bike("continental-gt-650", [on(RE, "Continental GT 650")], [
    { id: "heat-shield", name: "Heat Shield", job: "Keeps the heat of the exhaust away from your legs." },
    { id: "heat-shield-forged", name: "Heat Shield, forged carbon", job: "Keeps the heat of the exhaust away from your legs.", forged: true },
    { id: "front-fender", name: "Front Fender", job: "A carbon replacement for the front mudguard.", mount: "spacers" },
  ]),
  ...bike("himalayan", [on(RE, "Himalayan")], [
    { id: "exhaust-cat-pipe-guard", name: "Exhaust Cat Pipe Guard", job: "Covers the catalytic converter section of the exhaust, which runs hot next to your boot." },
    { id: "front-fender", name: "Front Fender", job: JOB.fender },
    { id: "exhaust-guard", name: "Exhaust Guard", job: "Covers the silencer where legs and luggage touch it." },
    { id: "bend-pipe-guard", name: "Bend Pipe Guard", job: "Covers the bend of the exhaust pipe and takes the knocks on rough tracks." },
    { id: "side-panels", name: "Side Panels", job: "Replace the look of the plain side panels under the seat." },
    { id: "rear-fender", name: "Rear Fender", job: "Covers the rear wheel and keeps spray off the tail and number plate." },
  ]),
  ...bike("zx-10r", [on("Kawasaki", "Ninja ZX-10R", "2021 onwards")], [
    { id: "front-fender", name: "Front fender", job: JOB.fender }, { id: "front-nose-fairing", name: "Front nose fairing", job: "The nose section that carries the headlights and the bike's face." },
    { id: "main-fairings", name: "Main fairings", job: "The large panels on both sides of the engine." }, { id: "side-fairings", name: "Side fairings", job: "The side panels behind the main fairings." },
    { id: "belly-pan", name: "Belly pan", job: JOB.belly }, { id: "tank-side-panels", name: "Tank side panels", job: JOB.tankSides },
    { id: "airbox-cover", name: "Airbox cover", job: "Covers the airbox in front of the tank." }, { id: "dash-board-panels", name: "Dashboard panels", job: "Trim the space on both sides of the instruments." },
    { id: "chassis-covers", name: "Chassis covers", job: JOB.frame }, { id: "sub-frame-cover", name: "Sub-frame cover", job: "Covers the sub-frame below the seat." },
    { id: "middle-seat-panel", name: "Middle seat panel", job: "Fills the space between the rider's seat and the tail." }, { id: "rear-seat-cowl", name: "Rear seat cowl", job: JOB.cowl },
    { id: "tail-fairing", name: "Tail fairing", job: JOB.tail }, { id: "tail-winglets", name: "Tail winglets", job: "A pair of winglets for the tail." },
    { id: "heel-guards", name: "Heel guards", job: JOB.heel }, { id: "chain-guard", name: "Chain guard", job: JOB.chain },
  ]),
  ...bike("s-1000-rr", RR_20, [
    { id: "front-fender", name: "Front fender", job: JOB.fender, fitNote: S1000_BOTH }, { id: "tank-side-panels", name: "Tank side panels", job: JOB.tankSides, fitNote: S1000_BOTH },
    { id: "swing-arm-covers", name: "Swing arm covers", job: "Cover the swing arm where boots and stones mark it.", mount: "tape", fitNote: S1000_BOTH },
    { id: "dashboard-side-covers", name: "Dashboard side covers", job: "Trim the space on both sides of the instruments.", fitNote: S1000_NOTE },
    { id: "chassis-covers", name: "Chassis covers", job: JOB.frame, fitNote: S1000_BOTH }, { id: "engine-guard", name: "Engine guard", job: "Fits over the engine side cover and takes the scrapes in its place.", fitNote: S1000_BOTH },
    { id: "rear-hugger", name: "Rear hugger with chain case", job: JOB.hugChain, fitNote: S1000_BOTH }, { id: "undertail", name: "Undertail", job: "Closes in the underside of the tail." },
  ]),
  ...bike("s-1000-rr", RR_20_ON, [
    { id: "belly-pan", name: "Belly pan", job: JOB.belly }, { id: "tank-airbox-cover", name: "Tank airbox cover", job: "Covers the front of the tank over the airbox." }, { id: "rear-seat-cowl", name: "Rear seat cowl", job: JOB.cowl },
  ]),
  ...bike("s-1000-rr", [on("BMW", "S 1000 RR", "2011 onwards")], [{ id: "rear-seat-panel", name: "Rear seat panel", job: "The panel and frame around the pillion seat." }]),
  ...bike("s-1000-rr", [on("BMW", "S 1000 RR M Sport", "2009 onwards")], [{ id: "m1000rr-replica-front-fender", name: "M 1000 RR replica front fender", job: "A front fender in the shape of the one on the M 1000 RR.", fitNote: "Other pages of the catalogue give 2011 onwards or 2020 for this fender. Ask us to confirm for your year." }]),
  ...bike("s-1000-rr-2015-2018", RR_15, [{ id: "belly-pan", name: "Belly pan", job: JOB.belly }, { id: "frame-covers", name: "Frame covers", job: JOB.frame }]),
  ...bike("panigale", PANIGALE, [
    { id: "front-fender", name: "Front fender", job: JOB.fender }, { id: "exhaust-guard", name: "Exhaust guard", job: "Covers the exhaust where your boot and leg come close to it." },
    { id: "heel-guards", name: "Heel guards", job: JOB.heel }, { id: "chain-guard", name: "Chain guard", job: JOB.chain },
  ]),
  ...bike("panigale", PANIGALE_ALL, [{ id: "shock-guard", name: "Shock guard", job: "Shields the rear shock from stones and heat." }, { id: "rear-hugger", name: "Rear hugger", job: JOB.hugger }]),
  ...bike("zx-6r", ZX6R, [
    { id: "rear-seat-cowl", name: "Rear seat cowl", job: JOB.cowl }, { id: "tank-cover", name: "Tank cover", job: JOB.tank, mount: "tape" }, { id: "rear-hugger", name: "Rear hugger", job: JOB.hugger },
    { id: "heel-guards", name: "Heel guards", job: JOB.heel }, { id: "tank-side-panels", name: "Tank side panels", job: JOB.tankSides }, { id: "tail-fairing", name: "Tail fairing", job: JOB.tail },
  ]),
  ...bike("zx-6r-2024", [on("Kawasaki", "Ninja ZX-6R", "2024 onwards")], [{ id: "front-fender", name: "Front fender", job: JOB.fender }]),
  ...bike("zx-6r-2019-2023", ZX6R_19, [
    { id: "front-fender", name: "Front fender", job: JOB.fender }, { id: "front-main-fairings", name: "Front main fairings", job: "The large panels on both sides of the engine." },
    { id: "front-headlight-fairing", name: "Front headlight fairing", job: "The nose section around the headlights." }, { id: "side-fairings", name: "Side fairings", job: "The side panels behind the main fairings." },
  ]),
  ...bike("z900", [on("Kawasaki", "Z900")], [
    { id: "front-fender", name: "Front fender", job: JOB.fender }, { id: "engine-covers", name: "Engine covers", job: "Fit over the engine side covers and take the scrapes in their place." },
    { id: "lower-side-fairings", name: "Lower side fairings", job: "Panels for the lower sides of the engine." }, { id: "frame-covers", name: "Frame covers", job: JOB.frame },
    { id: "heel-guards", name: "Heel guards", job: JOB.heel }, { id: "rear-hugger", name: "Rear hugger with chain guard", job: JOB.hugChain },
  ]),
  ...bike("ninja-300", [on("Kawasaki", "Ninja 300")], [{ id: "fuel-tank-cover", name: "Fuel tank cover", job: JOB.tank, mount: "tape" }, { id: "front-fender", name: "Front fender", job: JOB.fender }]),
  ...bike("rc-390", [on("KTM", "RC 390", "2018 onwards")], COVERS),
  ...bike("duke", [on("KTM", "250 Duke", "2017-2022"), on("KTM", "390 Duke", "2017-2022")], COVERS),
  ...bike("adventure", [on("KTM", "250 Adventure"), on("KTM", "390 Adventure")], COVERS),
  ...bike("vitpilen-svartpilen-250", [on("Husqvarna", "Vitpilen 250"), on("Husqvarna", "Svartpilen 250")], COVERS),
  ...bike("dominar", [on("Bajaj", "Dominar 250"), on("Bajaj", "Dominar 400")], [
    COVERS[1], { id: "tail-fairing-sliders", name: "Tail fairing sliders", job: "Cover the sides of the tail, where a bike gets knocked and scraped." },
    { id: "tank-slider", name: "Tank slider", job: "A pair of strips that protect the edges of the tank." }, { id: "frame-covers", name: "Frame covers", job: JOB.frame },
  ]),
  ...bike("r15-v4", [on("Yamaha", "R15 V4"), on("Yamaha", "R15M V4")], [{ id: "front-fender", name: "Front fender", job: JOB.fender }]),
  ...bike("mt-15-v2", [on("Yamaha", "MT-15 Version 2.0")], [{ id: "front-fender", name: "Front fender", job: JOB.fender }]),
  ...bike("rs457", [on("Aprilia", "RS 457")], [{ id: "extended-front-fender", name: "Extended front fender", job: "A longer front fender that covers more of the wheel." }]),
];
