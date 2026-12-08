// What the diagram viewer needs for one figure, computed on the server.
import type { BikeContext, FitState, SplitAttr } from "../fitment";
import { bestOffer } from "../offers";
import { partByNumber, positionFitment, type Figure } from ".";

export type ViewRow = {
  id: string;
  key: string;
  name: string;
  partNo: string | null;
  qty: number;
  remarks: string | null;
  slug: string | null;
  state: FitState | null;
  splitAttr: SplitAttr | null;
  price: number | null;
  sellerId: string | null;
  members: string[];
};

export function figureRows(configId: string, figure: Figure, bike: BikeContext | null): ViewRow[] {
  return figure.items.map((item, i) => {
    const part = item.partNo ? partByNumber(item.partNo) : undefined;
    const offer = part && bestOffer(part);
    const fit = part && positionFitment(part, configId, figure.id, item.key, bike);
    return {
      id: `${item.key}-${i}`,
      key: item.key,
      name: part?.name ?? item.desc,
      partNo: item.partNo,
      qty: item.qty ?? 1,
      remarks: item.remarks,
      slug: part?.slug ?? null,
      state: fit?.state ?? null,
      splitAttr: fit?.splitAttr ?? null,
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
