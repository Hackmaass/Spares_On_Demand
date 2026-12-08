// Rider's view of the bike (docs/03 §3B) over the book's figures.
export const CATEGORIES = [
  { id: "brakes", name: "Brakes", figures: ["abs"] },
  { id: "engine", name: "Engine", figures: ["engine", "cylinder-head", "crankcase-cylinder-barrel", "crankshaft", "engine-covers", "lubrication-system-sump", "cooling", "cooling-system"] },
  { id: "clutch-gearbox", name: "Clutch & gearbox", figures: ["clutch", "transmission", "gear-selector"] },
  { id: "fuel-air", name: "Fuel & air", figures: ["induction", "throttle-body-adaptor", "evap", "emission-control"] },
  { id: "tank", name: "Fuel tank & paint", figures: ["fuel-tank-black-magic", "fuel-tank-dr-mayhem", "fuel-tank-ice-queen", "fuel-tank-mister-clean", "fuel-tank-ventura-blue"] },
  { id: "exhaust", name: "Exhaust", figures: ["exhaust"] },
  { id: "electrical", name: "Electricals & lights", figures: ["electrical", "lighting", "lockset"] },
  { id: "wheels", name: "Wheels, tyres & chain", figures: ["front-wheel", "rear-wheel"] },
  { id: "suspension", name: "Suspension", figures: ["front-suspension", "rear-suspension"] },
  { id: "controls", name: "Handlebar & foot controls", figures: ["handlebars", "foot-controls"] },
  { id: "body", name: "Frame, body & seat", figures: ["frame", "front-bodywork", "side-bodywork", "rear-bodywork", "seats", "stands", "vehicle-identification", "info-and-emergency-equipment"] },
  { id: "accessories", name: "Accessories", figures: ["accessories"] },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export const categoryOfFigure = (figureId: string) =>
  CATEGORIES.find((c) => (c.figures as readonly string[]).includes(figureId))!;
