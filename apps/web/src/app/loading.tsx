import { AssemblingLogo } from "@/components/boot/assembling-logo";
import { s } from "@/lib/strings";

// the logo assembles after a short pause, so a page that arrives at once never shows it
export default function Loading() {
  return (
    <div className="shell grid min-h-[55dvh] place-items-center" role="status" aria-label={s.loading}>
      <AssemblingLogo variant="loader" />
    </div>
  );
}
