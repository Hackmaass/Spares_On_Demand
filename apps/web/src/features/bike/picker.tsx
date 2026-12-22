"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { saveBike } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { s } from "@/lib/strings";
import type { PickerMake } from "@/server/bike";

/** Chained selects: each stays disabled until the one before it is chosen. Saves to My Garage and opens the bike. */
export function BikePicker({ makes, idPrefix, initial }: { makes: PickerMake[]; idPrefix: string; initial?: { configId: string; colourId?: string } }) {
  const path = usePathname();
  const onCategory = /^\/c\/[a-z0-9-]+$/.test(path); // saveBike checks the path again
  const owner = makes.find((mk) => mk.models.some((m) => m.variants.some((v) => v.id === initial?.configId)));
  const start = owner?.models.find((m) => m.variants.some((v) => v.id === initial?.configId));
  // starts on the saved bike's make, else the first make: one tap fewer for the make that has parts
  const [makeId, setMake] = useState(owner?.id ?? makes[0].id);
  const [modelId, setModel] = useState(start?.id ?? "");
  const [configId, setConfig] = useState(start ? initial!.configId : "");
  const [paint, setPaint] = useState(initial?.colourId ?? "");
  const make = makes.find((m) => m.id === makeId)!;
  const model = make.models.find((m) => m.id === modelId);
  const variant = model?.variants.find((v) => v.id === configId);
  const paints = variant?.paints ?? [];

  return (
    <form action={saveBike} className="grid gap-3">
      <input type="hidden" name="go" value={onCategory ? "stay" : "bike"} />
      {onCategory && <input type="hidden" name="next" value={path} />}
      <div>
        <label htmlFor={`${idPrefix}-make`} className="mb-1 block text-sm font-semibold">{s.picker.make}</label>
        <select id={`${idPrefix}-make`} aria-describedby={make.soon ? `${idPrefix}-soon` : undefined} className="field" value={makeId} onChange={(e) => { setMake(e.target.value); setModel(""); setConfig(""); setPaint(""); }}>
          {makes.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>
      {make.soon ? (
        // no Search button: with no variant to save it could only do nothing
        <p id={`${idPrefix}-soon`} className="card grid gap-1 p-3 text-sm">
          <span className="font-semibold">{s.picker.soon}</span>
          <span>{s.picker.soonNote(make.name)}</span>
        </p>
      ) : (
        <>
          <div>
            <label htmlFor={`${idPrefix}-model`} className="mb-1 block text-sm font-semibold">{s.picker.model}</label>
            <select id={`${idPrefix}-model`} required className="field" value={modelId} onChange={(e) => {
              const next = make.models.find((m) => m.id === e.target.value);
              setModel(e.target.value);
              setConfig(next?.variants.length === 1 ? next.variants[0].id : "");
              setPaint("");
            }}>
              <option value="">{s.picker.chooseModel}</option>
              {make.models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-variant`} className="mb-1 block text-sm font-semibold">{s.picker.variant}</label>
            <select id={`${idPrefix}-variant`} name="configId" required className="field" disabled={!model} value={configId} onChange={(e) => { setConfig(e.target.value); setPaint(""); }}>
              <option value="">{s.picker.chooseVariant}</option>
              {model?.variants.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          {paints.length > 0 && (
            <div>
              <label htmlFor={`${idPrefix}-paint`} className="mb-1 block text-sm font-semibold">{s.picker.paint}</label>
              <select id={`${idPrefix}-paint`} name="colour" className="field" value={paint} onChange={(e) => setPaint(e.target.value)}>
                <option value="">{s.picker.anyPaint}</option>
                {paints.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          )}
          {/* never disabled: the required selects tell the buyer what is missing */}
          <SubmitButton className="btn-primary w-full">{s.picker.submit}</SubmitButton>
        </>
      )}
    </form>
  );
}
