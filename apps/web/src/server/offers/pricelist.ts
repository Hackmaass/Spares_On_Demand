// The distributor's MRP list, imported by tools/import_pricelist.py (docs/decisions/014-price-list.md).
// A part is in it only when its number matches the list exactly and the names agree; everything else is left out on purpose.
import data from "./pricelist-data.json";

export const PRICELIST: { importedOn: string; source: string; prices: Record<string, number> } = data;

/** MRP in integer paise, GST included, or undefined when the list has no safe match for this exact part number. */
export const mrpFor = (partNo: string): number | undefined => (Object.hasOwn(PRICELIST.prices, partNo) ? PRICELIST.prices[partNo] : undefined);
