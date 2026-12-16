"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { placeOrder, type CheckoutState } from "@/app/actions";
import { s } from "@/lib/strings";
import type { OrderField } from "@/server/orders";

type Field = { name: Exclude<OrderField, "note">; autoComplete: string; inputMode?: "numeric" | "tel"; maxLength: number; wide?: boolean; hint?: string };

// Two groups, one question each: who do we reach, and where does it go. Phones show one field per row except pincode + city.
const CONTACT: Field[] = [
  { name: "name", autoComplete: "name", maxLength: 60, wide: true },
  { name: "phone", autoComplete: "tel-national", inputMode: "tel", maxLength: 20, wide: true, hint: s.checkout.phoneHint },
];
const ADDRESS: Field[] = [
  { name: "line1", autoComplete: "street-address", maxLength: 120, wide: true },
  { name: "pincode", autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 },
  { name: "city", autoComplete: "address-level2", maxLength: 40 },
  { name: "state", autoComplete: "address-level1", maxLength: 40, wide: true },
];

export function CheckoutForm({ initial, returning }: { initial: Record<string, string>; returning: boolean }) {
  const [state, action, pending] = useActionState(placeOrder, { errors: {}, values: initial } as CheckoutState);
  const failed = Object.keys(state.errors).length > 0;
  // the submit button is far below the fields: take the buyer to the first wrong one
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [state]);
  const note = state.errors.note;

  const field = (f: Field) => {
    const error = state.errors[f.name];
    const describedBy = [f.hint && `${f.name}-hint`, error && `${f.name}-error`].filter(Boolean).join(" ") || undefined;
    return (
      <div key={f.name} className={f.wide ? "col-span-2" : ""}>
        <label htmlFor={f.name} className="mb-1 block text-sm font-semibold">{s.checkout[f.name]}</label>
        <input id={f.name} name={f.name} autoComplete={f.autoComplete} inputMode={f.inputMode} maxLength={f.maxLength}
          defaultValue={state.values[f.name]} aria-invalid={!!error} aria-describedby={describedBy} className="field" />
        {f.hint && !error && <p id={`${f.name}-hint`} className="mt-1 text-sm text-dim">{f.hint}</p>}
        {error && <p id={`${f.name}-error`} className="mt-1 text-sm text-accent-strong">{error}</p>}
      </div>
    );
  };

  return (
    <form ref={form} action={action} noValidate className="space-y-4">
      {returning && !failed && <p className="text-sm text-dim">{s.checkout.returning}</p>}
      <p role="alert" className="font-semibold text-accent-strong">
        {failed ? s.checkout.fix : state.message === "too-many-new" ? <>{s.checkout.tooMany} <Link href="/account/orders" className="link">{s.checkout.myOrders}</Link></> : ""}
      </p>
      <fieldset className="card grid grid-cols-2 gap-3 p-4">
        <legend className="sr-only">{s.checkout.contact}</legend>
        <p aria-hidden="true" className="h2 col-span-2">{s.checkout.contact}</p>
        {CONTACT.map(field)}
      </fieldset>
      <fieldset className="card grid grid-cols-2 gap-3 p-4">
        <legend className="sr-only">{s.checkout.address}</legend>
        <p aria-hidden="true" className="h2 col-span-2">{s.checkout.address}</p>
        {ADDRESS.map(field)}
        <div className="col-span-2">
          <label htmlFor="note" className="mb-1 block text-sm font-semibold">{s.checkout.note}</label>
          <textarea id="note" name="note" rows={2} maxLength={300} defaultValue={state.values.note} aria-invalid={!!note} aria-describedby={note ? "note-error" : undefined} className="field" />
          {note && <p id="note-error" className="mt-1 text-sm text-accent-strong">{note}</p>}
        </div>
      </fieldset>
      <div>
        <button className="btn btn-primary w-full sm:w-auto sm:min-w-64" disabled={pending}>{pending ? s.checkout.placing : s.checkout.place}</button>
        <p className="mt-2 text-sm text-dim">{s.checkout.privacy}</p>
      </div>
    </form>
  );
}
