import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoDrawing } from "@/features/diagram/thumb";
import { Viewer } from "@/features/diagram/viewer";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, GT650 } from "@/server/bike";
import { figureById, sourceRef } from "@/server/catalog";
import { drawingUrl } from "@/server/catalog/drawings";
import { assembliesContaining, figureRows } from "@/server/catalog/figure-view";

type Props = { params: Promise<{ configId: string; figureId: string }>; searchParams: Promise<{ h?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const figure = figureById((await params).figureId);
  return { title: figure ? `${s.list.figure(figure.title)}, ${GT650.model}` : s.notFound.title };
}

export default async function FigurePage({ params, searchParams }: Props) {
  const { configId, figureId } = await params;
  const figure = figureById(figureId);
  if (configId !== GT650.id || !figure) notFound();
  const { h } = await searchParams;
  const rows = figureRows(figure, bikeContext(await savedBike()));
  const drawing = figure.drawings[0];
  const url = drawing && drawingUrl(drawing.file);
  const containing = Object.fromEntries((drawing?.callouts ?? []).map((c) => [c.key, assembliesContaining(figure, c.key)]));
  return (
    <div className="shell pt-2">
      <nav aria-label="Breadcrumb" className="text-sm text-dim">
        <Link href={`/bike/${GT650.id}/diagrams`} className="link inline-flex min-h-12 items-center">{s.diagrams.title}</Link> / {figure.title}
      </nav>
      <h1 className="h1 mb-4">{figure.title}</h1>
      {!url && <div className="mb-4"><NoDrawing /></div>}
      <Viewer
        key={figure.id}
        title={figure.title}
        rows={rows}
        containing={containing}
        initial={typeof h === "string" ? h.slice(0, 4) : undefined}
        drawing={url ? { url, width: drawing.width, height: drawing.height, callouts: drawing.callouts } : null}
      />
      <p className="mt-3 text-sm text-dim">{s.part.source(sourceRef)}</p>
    </div>
  );
}
