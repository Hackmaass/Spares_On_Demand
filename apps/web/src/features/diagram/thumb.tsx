import { PixelIcon } from "@/components/pixel-icon";
import { s } from "@/lib/strings";
import type { Figure } from "@/server/catalog";
import { drawingUrl } from "@/server/catalog/drawings";

/** The figure's drawing with one key marked. Falls back to a labelled placeholder when unpublished. */
export function DrawingThumb({ figure, keyNo }: { figure: Figure; keyNo: string }) {
  const drawing = figure.drawings[0];
  const url = drawing && drawingUrl(drawing.file);
  if (!url) return <NoDrawing />;
  const marks = drawing.callouts.filter((c) => c.key === keyNo);
  return (
    <div className="relative max-w-xl border-2 border-line bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element -- local-only file, not for the image optimiser */}
      <img src={url} alt={`${figure.title} drawing, key ${keyNo} marked`} width={drawing.width} height={drawing.height} loading="lazy" className="h-auto w-full" />
      {marks.map((m, i) => (
        <span key={i} aria-hidden="true" className="absolute size-8 -translate-x-1/2 -translate-y-1/2 border-2 border-red bg-gold/55" style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }} />
      ))}
    </div>
  );
}

export function NoDrawing() {
  return (
    <div className="frame flex max-w-xl items-center gap-4 px-3 py-3">
      <PixelIcon name="drawing" size={40} className="shrink-0 text-dim" />
      <div>
        <p className="font-semibold">{s.diagrams.notDrawnTitle}</p>
        <p className="text-sm text-dim">{s.diagrams.notDrawnBody}</p>
      </div>
    </div>
  );
}
