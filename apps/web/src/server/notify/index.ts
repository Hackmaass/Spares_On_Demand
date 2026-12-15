// Email through Resend's HTTP API (no SDK). A failed email never fails an order: the order is already saved and the client's inbox page lists it.
import type { RequestLine } from "../orders";

export async function sendEmail(msg: { to: string[]; subject: string; text: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !msg.to.length) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      // shortcut: Resend's test sender only reaches the Resend account owner; set EMAIL_FROM once a domain is verified
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Spares on Demand <onboarding@resend.dev>", ...msg }),
    });
    if (!res.ok) console.error(`email not sent: Resend answered ${res.status}`);
    return res.ok;
  } catch {
    console.error("email not sent: network error");
    return false;
  }
}

const parts = (n: number) => `${n} ${n === 1 ? "part" : "parts"}`;

/** To the client. No phone or address: those are on the order page behind the admin login. */
export function newOrderAlert(o: { number: string; bike: string | null; lines: RequestLine[]; link: string }) {
  const misfits = o.lines.filter((l) => l.fit === "NO");
  return {
    subject: `New order ${o.number}: ${parts(o.lines.length)}`,
    text: [
      `A new order request came in: ${o.number}`,
      ...(o.bike ? [`Bike: ${o.bike}`] : []),
      "",
      ...o.lines.map((l) => `${l.qty} × ${l.name} (${l.partNo})`),
      ...(misfits.length ? ["", `Check before quoting: ${misfits.map((l) => l.partNo).join(", ")} does not fit the customer's saved bike.`] : []),
      "",
      `Open the order, call or WhatsApp the customer: ${o.link}`,
    ].join("\n"),
  };
}

export function customerConfirmation(o: { number: string; link: string }) {
  return {
    subject: `We got your order request ${o.number}`,
    text: [
      `Thanks. We received your order request ${o.number}.`,
      "We will message you with the price and when it can ship.",
      "",
      `Follow it here: ${o.link}`,
    ].join("\n"),
  };
}
