import { CircleAlert, CircleCheck, CircleHelp, CircleX } from "lucide-react";
import { s } from "@/lib/strings";
import type { FitState, SplitAttr } from "@/server/fitment";

export const FIT_ICON = { FITS: CircleCheck, NO: CircleX, CHECK: CircleAlert, NOBIKE: CircleHelp } as const;

/** Words, icon and colour together: never colour alone. */
export function FitChip({ state, splitAttr }: { state: FitState; splitAttr?: SplitAttr | null }) {
  const Icon = FIT_ICON[state];
  return (
    <span className={`fit fit-${state}`}>
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {state === "CHECK" && splitAttr ? s.fit.check[splitAttr] : s.fit.chip[state]}
    </span>
  );
}
