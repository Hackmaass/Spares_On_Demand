"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { s } from "@/lib/strings";

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="btn btn-quiet px-3" onClick={async () => {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // clipboard blocked: the number is selectable text right beside the button
      }
    }}>
      {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
      <span aria-live="polite">{copied ? s.part.copied : s.part.copy}</span>
    </button>
  );
}
