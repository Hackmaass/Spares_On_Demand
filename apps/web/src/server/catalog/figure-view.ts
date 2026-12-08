// What the diagram viewer needs for one figure, computed on the server.
import type { BikeContext, FitState } from "../fitment";
import { bestOffer } from "../offers";
import { partByNumber, partFitment, type Figure } from ".";

export type ViewRow = {
  id: string;
  key: string;
  name: string;
  partNo: string | null;
  qty: number;
  slug: string | null;
  state: FitState | null;
  price: number | null;
  sellerId: string | null;
  members: string[];
};

export function figureRows(figure: Figure, bike: BikeContext | null): ViewRow[] {
  return figure.items.map((item, i) => {
    const part = item.partNo ? partByNumber(item.partNo) : undefined;
    const offer = part && bestOffer(part);
    return {
      id: `${item.key}-${i}`,
      key: item.key,
      name: part?.name ?? item.desc,
      partNo: item.partNo,
      qty: item.qty ?? 1,
      slug: part?.slug ?? null,
      state: part ? partFitment(part, bike).state : null,
      price: offer?.price ?? null,
      sellerId: offer?.sellerId ?? null,
      members: figure.assemblies[item.key] ?? [],
    };
  });
}

/** Assemblies that contain a key which has no row of its own. The book mixes "J" and "j". */
export const assembliesContaining = (figure: Figure, key: string) =>
  Object.entries(figure.assemblies)
    .filter(([, members]) => members.some((m) => m.toLowerCase() === key.toLowerCase()))
    .map(([name]) => name);
