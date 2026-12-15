"use client";

import { useActionState } from "react";
import { saveOrderQuote, type QuoteState } from "@/app/actions";
import { s } from "@/lib/strings";

export function QuoteForm({ orderId, rupees, message }: { orderId: string; rupees: number | null; message: string }) {
  const [state, action, pending] = useActionState(saveOrderQuote, { status: "idle" } as QuoteState);
  return (
    <form action={action} className="card space-y-3 p-4">
      <input type="hidden" name="order" value={orderId} />
      <div>
        <label htmlFor="quote" className="mb-1 block text-sm font-semibold">{s.admin.quoteLabel}</label>
        <input id="quote" name="quote" inputMode="decimal" defaultValue={rupees ?? ""} autoComplete="off" className="field" />
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block text-sm font-semibold">{s.admin.messageLabel}</label>
        <textarea id="message" name="message" rows={3} maxLength={500} defaultValue={message} className="field" />
      </div>
      <p role="alert" className="font-semibold text-accent-strong">{state.status === "error" ? s.admin.badAmount : ""}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={pending}>{s.admin.save}</button>
        <p role="status" className="font-semibold">{state.status === "saved" ? s.admin.saved : ""}</p>
      </div>
    </form>
  );
}
