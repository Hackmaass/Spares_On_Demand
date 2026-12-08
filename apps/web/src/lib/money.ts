const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
/** Money is integer paise everywhere; this is the only place it becomes rupees. */
export const formatINR = (paise: number) => inr.format(paise / 100);
export const percentOff = (price: number, mrp: number) => Math.floor(((mrp - price) / mrp) * 100);
