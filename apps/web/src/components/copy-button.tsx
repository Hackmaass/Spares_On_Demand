"use client";

import { useState } from "react";
import { s } from "@/lib/strings";

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="btn btn-quiet text-sm" onClick={async () => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // clipboard blocked: the number is selectable text right beside the button
      }
    }}>
      <span aria-live="polite">{copied ? s.part.copied : s.part.copy}</span>
    </button>
  );
}
