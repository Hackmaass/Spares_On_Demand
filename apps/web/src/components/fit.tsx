import { saveBike } from "@/app/actions";
import { s } from "@/lib/strings";
import { COLOURS } from "@/server/bike";
import type { FitState } from "@/server/fitment";
import { PixelIcon, type IconName } from "./pixel-icon";

const ICON: Record<FitState, IconName> = { FITS: "fits", NO: "no", CHECK: "check", NOBIKE: "bike" };

/** Words, icon and colour together: never colour alone. */
export function FitChip({ state, label }: { state: FitState; label?: string }) {
  return (
    <span className={`fit fit-${state}`}>
      <PixelIcon name={ICON[state]} size={12} />
      {label ?? s.fit.chip[state]}
    </span>
  );
}

/** Answered in place, one tap, saved to the garage (docs/dev/02 §4). */
export function PaintChoices({ selected, label = s.fit.ask }: { selected?: string; label?: string }) {
  return (
    <form action={saveBike}>
      <fieldset>
        <legend className="mb-2 font-semibold">{label}</legend>
        <div className="flex flex-wrap gap-2">
          {COLOURS.map((c) => (
            <button key={c.id} name="colour" value={c.id} aria-pressed={selected === c.id} className={`btn ${selected === c.id ? "btn-ghost" : "btn-quiet"}`}>
              <span className="swatch" style={{ background: c.swatch }} aria-hidden="true" />
              {c.name}
            </button>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
