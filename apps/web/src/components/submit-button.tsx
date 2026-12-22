"use client";

import { useFormStatus } from "react-dom";

/** A form's own button, showing that it is working while its server action runs. */
export function SubmitButton({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button className={`btn ${className}`} disabled={pending} aria-busy={pending || undefined}><span>{children}</span></button>;
}
