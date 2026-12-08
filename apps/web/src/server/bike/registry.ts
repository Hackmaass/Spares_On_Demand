// One entry per parts book we hold. Only what the book's own name states: no specs from memory, no years.
// Add a bike only together with its imported book (tools/import_catalogue.py, same id).

export type Config = { id: string; modelId: string; model: string; variant: string; emission?: "BS3" | "BS6"; abs?: string };

const bike = (modelId: string, model: string, id: string, variant: string, emission?: Config["emission"], abs?: string): Config =>
  ({ id, modelId, model, variant, emission, abs });

export const CONFIGS: Config[] = [
  bike("bullet-350", "Bullet 350", "bullet-350-es-bs6", "ES · BS6", "BS6"),
  bike("classic-350", "Classic 350", "classic-350-bs3", "BS3", "BS3"),
  bike("classic-350", "Classic 350", "classic-350-bs6-dual-abs", "BS6 · Dual-channel ABS", "BS6", "Dual-channel"),
  bike("classic-350", "Classic 350", "classic-350-bs6-single-abs", "BS6 · Single-channel ABS", "BS6", "Single-channel"),
  bike("classic-500", "Classic 500", "classic-500-bs3", "BS3", "BS3"),
  bike("continental-gt-650", "Continental GT 650", "continental-gt-650-bs6", "BS6", "BS6"),
  bike("interceptor-650", "Interceptor 650", "interceptor-650-bs6", "BS6", "BS6"),
  bike("himalayan", "Himalayan", "himalayan-bs3", "BS3", "BS3"),
  bike("himalayan", "Himalayan", "himalayan-bs6", "BS6", "BS6"),
  bike("meteor-350", "Meteor 350", "meteor-350-fireball", "Fireball"),
  bike("meteor-350", "Meteor 350", "meteor-350-stellar", "Stellar"),
  bike("meteor-350", "Meteor 350", "meteor-350-supernova", "Supernova"),
];

export const MODELS = [...new Map(CONFIGS.map((c) => [c.modelId, { id: c.modelId, name: c.model }])).values()].map((m) => ({
  ...m,
  configs: CONFIGS.filter((c) => c.modelId === m.id),
}));

export const configById = (id: string | undefined) => CONFIGS.find((c) => c.id === id);
export const bikeLabel = (c: Config) => `${c.model} · ${c.variant}`;
