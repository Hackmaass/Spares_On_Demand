"use client";

import Link from "@/components/link";
import { useActionState, useEffect, useRef } from "react";
import { placeOrder, type CheckoutState } from "@/app/actions";
import { SendingScreen } from "@/components/boot/sending-screen";
import { s } from "@/lib/strings";
import type { OrderField } from "@/server/orders";

// States and union territories: a phone shows a picker for a <select>, and nobody mistypes Maharashtra.
const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
  "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
  "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

type Field = { name: Exclude<OrderField, "note" | "phone">; autoComplete: string; inputMode?: "numeric"; maxLength?: number; wide?: boolean; capitalize?: boolean; select?: boolean };

// One card, top to bottom as a delivery address is read: who, where, then pincode and city side by side.
const FIELDS: Field[] = [
  { name: "name", autoComplete: "name", maxLength: 60, wide: true, capitalize: true },
  { name: "line1", autoComplete: "street-address", maxLength: 120, wide: true, capitalize: true },
  { name: "pincode", autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 },
  { name: "city", autoComplete: "address-level2", maxLength: 40, capitalize: true },
  { name: "state", autoComplete: "address-level1", wide: true, select: true },
];

export function CheckoutForm() {
  const [state, action, pending] = useActionState(placeOrder, { errors: {}, values: {} } as CheckoutState);
  const failed = Object.keys(state.errors).length > 0;
  // the submit button is far below the fields: take the buyer to the first wrong one
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [state]);
  const note = state.errors.note;

  const field = (f: Field) => {
    const error = state.errors[f.name];
    const shared = { id: f.name, name: f.name, autoComplete: f.autoComplete, defaultValue: state.values[f.name], "aria-invalid": !!error, "aria-describedby": error ? `${f.name}-error` : undefined, className: "field" };
    return (
      <div key={f.name} className={f.wide ? "col-span-2" : ""}>
        <label htmlFor={f.name} className="mb-1 block text-sm font-semibold">{s.checkout[f.name]}</label>
        {f.select ? (
          <select {...shared}>
            <option value="">{s.checkout.pickState}</option>
            {STATES.map((st) => <option key={st}>{st}</option>)}
          </select>
        ) : (
          <input {...shared} inputMode={f.inputMode} maxLength={f.maxLength} autoCapitalize={f.capitalize ? "words" : undefined} enterKeyHint="next" />
        )}
        {error && <p id={`${f.name}-error`} className="mt-1 text-sm text-accent-strong">{error}</p>}
      </div>
    );
  };

  return (
    <form ref={form} action={action} noValidate className="relative space-y-4">
      {pending && <SendingScreen />}
      {/* always mounted, so the message is announced; out of the flow while empty, so the card lines up with the one beside it */}
      <p role="alert" className={failed ? "font-semibold text-accent-strong" : "absolute"}>{failed ? s.checkout.fix : ""}</p>
      <fieldset className="card grid grid-cols-2 gap-3 p-4">
        <legend className="sr-only">{s.checkout.address}</legend>
        <p aria-hidden="true" className="h2 col-span-2">{s.checkout.address}</p>
        {FIELDS.map(field)}
        <div className="col-span-2">
          <label htmlFor="note" className="mb-1 block text-sm font-semibold">{s.checkout.note}</label>
          <textarea id="note" name="note" rows={2} maxLength={300} autoCapitalize="sentences" defaultValue={state.values.note} aria-invalid={!!note} aria-describedby={note ? "note-error" : undefined} className="field" />
          {note && <p id="note-error" className="mt-1 text-sm text-accent-strong">{note}</p>}
        </div>
      </fieldset>
      <div>
        {/* before the button, so the fee is read before the order goes; a new tab, so the filled-in form is not lost */}
        <p className="text-sm">{s.checkout.fee}</p>
        <p className="mb-2 text-sm">{s.checkout.agree} <Link href="/policies/terms" target="_blank" className="link inline-block py-3.5 font-semibold">{s.checkout.terms}<span className="sr-only"> {s.checkout.newTab}</span></Link></p>
        <button className="btn btn-primary w-full sm:w-auto sm:min-w-64" disabled={pending}>{pending ? s.checkout.placing : s.checkout.place}</button>
        <p className="mt-2 text-sm text-dim">{s.checkout.privacy}</p>
      </div>
    </form>
  );
}
