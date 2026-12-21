// One entry per parts book we hold. Only what the book's own name states: no specs from memory, no years.
// Add a bike only together with its imported book (tools/import_catalogue.py, same id). A new make's first bike
// sets its makeId (add a helper like `bike` for that make); the make itself is already listed in MAKES.

/** Makes in picker order. A make with no bikes below is listed as "coming soon" until its parts book is imported. */
export const MAKES = [
  { id: "royal-enfield", name: "Royal Enfield" },
  { id: "kawasaki", name: "Kawasaki" },
  { id: "bajaj", name: "Bajaj" },
  { id: "triumph", name: "Triumph" },
  { id: "jawa", name: "Jawa" },
  { id: "yezdi", name: "Yezdi" },
  { id: "husqvarna", name: "Husqvarna" },
  { id: "ktm", name: "KTM" },
  { id: "honda", name: "Honda" },
  { id: "suzuki", name: "Suzuki" },
  { id: "harley-davidson", name: "Harley-Davidson" },
  { id: "yamaha", name: "Yamaha" },
];

export type Config = { id: string; makeId: string; modelId: string; model: string; variant: string; emission?: "BS3" | "BS6"; abs?: string; /** folder under private/diagrams when several bikes of one combined book share its drawings */ drawings?: string };

const bike = (modelId: string, model: string, id: string, variant: string, emission?: Config["emission"], abs?: string): Config =>
  ({ id, makeId: "royal-enfield", modelId, model, variant, emission, abs });
// the UCE 2015 and retired-models books list several bikes in columns; each book's drawings are shared by its bikes
const uce = (modelId: string, model: string, id: string, variant: string): Config => ({ ...bike(modelId, model, id, variant), drawings: "uce-2015" });
const retired = (modelId: string, model: string, id: string, variant: string): Config => ({ ...bike(modelId, model, id, variant), drawings: "retired-2025" });

export const CONFIGS: Config[] = [
  bike("bullet-350", "Bullet 350", "bullet-350-es-bs6", "ES · BS6", "BS6"),
  uce("bullet-350", "Bullet 350", "bullet-350-uce-ks", "UCE · Kick start"),
  uce("bullet-350", "Bullet 350", "bullet-350-uce-es", "UCE · Electric start"),
  retired("bullet-350", "Bullet 350", "bullet-350-std", "Std · Retired"),
  bike("classic-350", "Classic 350", "classic-350-bs3", "BS3", "BS3"),
  bike("classic-350", "Classic 350", "classic-350-bs6-dual-abs", "BS6 · Dual-channel ABS", "BS6", "Dual-channel"),
  bike("classic-350", "Classic 350", "classic-350-bs6-single-abs", "BS6 · Single-channel ABS", "BS6", "Single-channel"),
  uce("classic-350", "Classic 350", "classic-350-uce", "UCE"),
  bike("classic-500", "Classic 500", "classic-500-bs3", "BS3", "BS3"),
  uce("classic-500", "Classic 500", "classic-500-efi-uce", "UCE · EFI"),
  bike("continental-gt-650", "Continental GT 650", "continental-gt-650-bs6", "BS6", "BS6"),
  bike("interceptor-650", "Interceptor 650", "interceptor-650-bs6", "BS6", "BS6"),
  bike("himalayan", "Himalayan", "himalayan-bs3", "BS3", "BS3"),
  bike("himalayan", "Himalayan", "himalayan-bs6", "BS6", "BS6"),
  bike("meteor-350", "Meteor 350", "meteor-350-fireball", "Fireball"),
  bike("meteor-350", "Meteor 350", "meteor-350-stellar", "Stellar"),
  bike("meteor-350", "Meteor 350", "meteor-350-supernova", "Supernova"),
  uce("electra-350", "Electra 350", "electra-350-uce-es", "UCE · Electric start"),
  retired("deluxe", "Deluxe", "deluxe-dlx", "Retired"),
  retired("machismo", "Machismo", "machismo-mac", "Retired"),
  retired("campus", "Campus", "campus-cam", "Retired"),
  retired("electra-4s", "Electra 4S", "electra-4s-ks", "Kick start"),
  retired("electra-4s", "Electra 4S", "electra-4s-es", "Electric start"),
  retired("electra-5s", "Electra 5S", "electra-5s-ks", "Kick start"),
  retired("electra-5s", "Electra 5S", "electra-5s-es", "Electric start"),
  retired("bullet-500", "Bullet 500", "bullet-500", "Retired"),
  retired("lightning-500", "Lightning 500", "lightning-500", "Retired"),
  retired("lightning-535", "Lightning 535", "lightning-535", "Standard"),
  retired("lightning-535", "Lightning 535", "lightning-535-es", "ES"),
  retired("machismo-a350", "Machismo A350", "machismo-a350", "4S & 5S"),
  retired("machismo-a500", "Machismo A500", "machismo-a500", "Retired"),
  retired("thunderbird", "Thunderbird", "thunderbird-ks", "Kick start"),
  retired("thunderbird", "Thunderbird", "thunderbird-es", "Electric start"),
];

export const MODELS = [...new Map(CONFIGS.map((c) => [c.modelId, { id: c.modelId, name: c.model }])).values()].map((m) => ({
  ...m,
  configs: CONFIGS.filter((c) => c.modelId === m.id),
}));

export const configById = (id: string | undefined) => CONFIGS.find((c) => c.id === id);
export const makeOf = (c: Config) => MAKES.find((m) => m.id === c.makeId)!;
export const bikeLabel = (c: Config) => `${c.model} · ${c.variant}`;
