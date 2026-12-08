import { ImageOff } from "lucide-react";
import { s } from "@/lib/strings";
import type { Figure } from "@/server/catalog";
import { drawingUrl } from "@/server/catalog/drawings";

/** The section's drawing with one key marked. Falls back to a labelled placeholder when unpublished. */
export function DrawingThumb({ configId, figure, keyNo }: { configId: string; figure: Figure; keyNo: string }) {
  // a section may span several drawings: show the one that carries this key
  const drawing = figure.drawings.find((d) => d.callouts.some((c) => c.key === keyNo)) ?? figure.drawings[0];
  const url = drawing && drawingUrl(configId, drawing.file);
  if (!url) return <NoDrawing />;
  return (
    <div className="card relative max-w-xl overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- local-only file, not for the image optimiser */}
      <img src={url} alt={s.diagrams.thumbAlt(figure.title, keyNo)} width={drawing.width} height={drawing.height} loading="lazy" className="h-auto w-full" />
      {drawing.callouts.filter((c) => c.key === keyNo).map((m, i) => (
        <span key={i} aria-hidden="true" className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent bg-accent/20" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} />
      ))}
    </div>
  );
}

export function NoDrawing() {
  return (
    <div className="card flex max-w-xl items-center gap-4 p-4">
      <ImageOff aria-hidden="true" className="size-8 shrink-0 text-edge" strokeWidth={1.5} />
      <div>
        <p className="font-semibold">{s.diagrams.notDrawnTitle}</p>
        <p className="text-sm text-dim">{s.diagrams.notDrawnBody}</p>
      </div>
    </div>
  );
}
