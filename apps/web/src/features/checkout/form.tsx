"use client";

import { useActionState, useEffect, useRef } from "react";
import { placeOrder, type CheckoutState } from "@/app/actions";
import { s } from "@/lib/strings";
import type { AddressField, PaymentMethod } from "@/server/checkout";

const FIELDS: { name: Exclude<AddressField, "payment">; autoComplete: string; inputMode?: "numeric" | "tel"; maxLength: number; wide?: boolean }[] = [
  { name: "name", autoComplete: "name", maxLength: 60, wide: true },
  { name: "phone", autoComplete: "tel-national", inputMode: "tel", maxLength: 10, wide: true },
  { name: "pincode", autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 },
  { name: "city", autoComplete: "address-level2", maxLength: 40 },
  { name: "line1", autoComplete: "street-address", maxLength: 120, wide: true },
  { name: "state", autoComplete: "address-level1", maxLength: 40, wide: true },
];

export function CheckoutForm({ methods }: { methods: readonly PaymentMethod[] }) {
  const [state, action, pending] = useActionState(placeOrder, { errors: {}, values: {} } as CheckoutState);
  const failed = Object.keys(state.errors).length > 0;
  // the submit button is far below the fields: take the buyer to the first wrong one
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { form.current?.querySelector<HTMLElement>('input[aria-invalid="true"]')?.focus(); }, [state]);
  return (
    <form ref={form} action={action} noValidate className="space-y-4">
      <p role="alert" className="font-semibold text-accent-strong">{failed ? s.checkout.fix : ""}</p>
      <fieldset className="card grid grid-cols-2 gap-3 p-4">
        <legend className="sr-only">{s.checkout.address}</legend>
        <p aria-hidden="true" className="h2 col-span-2">{s.checkout.address}</p>
        {FIELDS.map((f) => (
          <div key={f.name} className={f.wide ? "col-span-2" : ""}>
            <label htmlFor={f.name} className="mb-1 block text-sm font-semibold">{s.checkout[f.name]}</label>
            <input id={f.name} name={f.name} autoComplete={f.autoComplete} inputMode={f.inputMode} maxLength={f.maxLength}
              defaultValue={state.values[f.name]} aria-invalid={!!state.errors[f.name]} aria-describedby={state.errors[f.name] ? `${f.name}-error` : undefined} className="field" />
            {state.errors[f.name] && <p id={`${f.name}-error`} className="mt-1 text-sm text-accent-strong">{state.errors[f.name]}</p>}
          </div>
        ))}
      </fieldset>
      <fieldset aria-describedby={state.errors.payment ? "payment-error" : undefined} className="card p-4">
        <legend className="sr-only">{s.checkout.payment}</legend>
        <p aria-hidden="true" className="h2 mb-1">{s.checkout.payment}</p>
        {methods.map((m) => (
          <label key={m} className="flex min-h-12 cursor-pointer items-center gap-3">
            <input type="radio" name="payment" value={m} defaultChecked={(state.values.payment ?? "upi") === m} className="size-5" />
            {s.checkout.methods[m]}
          </label>
        ))}
        {state.errors.payment && <p id="payment-error" className="text-sm text-accent-strong">{state.errors.payment}</p>}
      </fieldset>
      <button className="btn btn-primary w-full sm:w-auto sm:min-w-64" disabled={pending}>{pending ? s.checkout.placing : s.checkout.place}</button>
    </form>
  );
}
