// The saved bike ("My Garage"): one cookie, "configId.paintId".
import { paintsFor } from "../catalog";
import type { BikeContext } from "../fitment";
import { bikeLabel, configById, MODELS, type Config } from "./registry";

export * from "./registry";

export type SavedBike = { configId: string; colourId?: string };

/** Parses the garage cookie. Anything unexpected means "no bike", never a guess. */
export function parseSavedBike(raw: string | undefined): SavedBike | null {
  if (!raw) return null;
  const [configId, paint] = raw.split(".");
  if (!configById(configId)) return null;
  return { configId, colourId: paintsFor(configId).some((p) => p.id === paint) ? paint : undefined };
}

export const serialiseBike = (b: SavedBike) => (b.colourId ? `${b.configId}.${b.colourId}` : b.configId);

export const bikeContext = (b: SavedBike | null): BikeContext | null =>
  b ? { candidates: [b.configId], colourId: b.colourId } : null;

export type GarageBike = SavedBike & { config: Config; label: string; paint?: string };

/** The saved bike with the words the pages show. */
export function describeBike(b: SavedBike | null): GarageBike | null {
  const config = b && configById(b.configId);
  if (!b || !config) return null;
  return { ...b, config, label: bikeLabel(config), paint: paintsFor(config.id).find((p) => p.id === b.colourId)?.name };
}

/** Everything the chained Model -> Variant -> Paint selects need, as plain data for the client. */
export const pickerModels = () =>
  MODELS.map((m) => ({ id: m.id, name: m.name, variants: m.configs.map((c) => ({ id: c.id, name: c.variant, paints: paintsFor(c.id) })) }));
export type PickerModel = ReturnType<typeof pickerModels>[number];
