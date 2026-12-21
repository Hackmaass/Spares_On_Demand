import { s } from "@/lib/strings";
import { AssemblingLogo } from "./assembling-logo";

/**
 * Shown while an order request is being sent (checkout form pending), until the browser leaves for WhatsApp.
 * The logo assembles at once. It ends itself after a few seconds (CSS), so coming back from WhatsApp never finds it stuck.
 */
export function SendingScreen() {
  return (
    <div data-sending className="sending on-bar">
      <div role="status" className="grid justify-items-center gap-4 text-center">
        <AssemblingLogo variant="loader" />
        <p className="text-lg font-extrabold [font-stretch:108%]">{s.checkout.placing}</p>
      </div>
    </div>
  );
}
