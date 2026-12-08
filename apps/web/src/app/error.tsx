"use client";

import { s } from "@/lib/strings";

export default function ErrorScreen({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell max-w-2xl pt-10">
      <h1 className="h1 text-gold">{s.error.title}</h1>
      <p className="mt-2 mb-4 text-dim">{s.error.body}</p>
      <button type="button" className="btn btn-gold" onClick={reset}>{s.error.retry}</button>
    </div>
  );
}
