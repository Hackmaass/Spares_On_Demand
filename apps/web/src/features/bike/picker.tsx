"use client";

import { useState } from "react";
import { saveBike } from "@/app/actions";
import { s } from "@/lib/strings";
import type { PickerModel } from "@/server/bike";

/** Chained selects: each stays disabled until the one before it is chosen. Saves to My Garage and opens the bike. */
export function BikePicker({ models, idPrefix, initial }: { models: PickerModel[]; idPrefix: string; initial?: { configId: string; colourId?: string } }) {
  const start = models.find((m) => m.variants.some((v) => v.id === initial?.configId));
  const [modelId, setModel] = useState(start?.id ?? "");
  const [configId, setConfig] = useState(start ? initial!.configId : "");
  const [paint, setPaint] = useState(initial?.colourId ?? "");
  const model = models.find((m) => m.id === modelId);
  const variant = model?.variants.find((v) => v.id === configId);
  const paints = variant?.paints ?? [];

  return (
    <form action={saveBike} className="grid gap-3">
      <input type="hidden" name="go" value="bike" />
      <div>
        <label htmlFor={`${idPrefix}-model`} className="mb-1 block text-sm font-semibold">{s.picker.model}</label>
        <select id={`${idPrefix}-model`} required className="field" value={modelId} onChange={(e) => {
          const next = models.find((m) => m.id === e.target.value);
          setModel(e.target.value);
          setConfig(next?.variants.length === 1 ? next.variants[0].id : "");
          setPaint("");
        }}>
          <option value="">{s.picker.chooseModel}</option>
          {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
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
      <button className="btn btn-primary w-full">{s.picker.submit}</button>
    </form>
  );
}
