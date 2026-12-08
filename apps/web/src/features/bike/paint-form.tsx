import { saveBike } from "@/app/actions";
import { s } from "@/lib/strings";
import type { Paint } from "@/server/catalog";

/** Answered in place and saved to the garage (docs/dev/02 §4). Stays on the page. */
export function PaintForm({ id, configId, paints, selected }: { id: string; configId: string; paints: Paint[]; selected?: string }) {
  if (!paints.length) return null;
  return (
    <form action={saveBike} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="configId" value={configId} />
      <div className="min-w-48 flex-1">
        <label htmlFor={id} className="mb-1 block text-sm font-semibold">{s.bike.paint}</label>
        <select id={id} name="colour" key={selected ?? ""} defaultValue={selected ?? ""} className="field">
          <option value="">{s.picker.anyPaint}</option>
          {paints.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <button className="btn btn-outline">{s.buy.apply}</button>
    </form>
  );
}
