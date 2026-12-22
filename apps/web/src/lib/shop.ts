import { s } from "./strings";

/** The shop's WhatsApp chat with a message already typed. Server only: ORDER_WHATSAPP overrides the published number. */
export const shopWhatsAppUrl = (text: string) =>
  `https://wa.me/${(process.env.ORDER_WHATSAPP || s.footer.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

/** For a part with no listed price: the shop replies with it. Names the part only, nothing about the buyer. */
export const askPriceUrl = (part: { name: string; partNo: string }) => shopWhatsAppUrl(s.buy.askText(part.name, part.partNo));
