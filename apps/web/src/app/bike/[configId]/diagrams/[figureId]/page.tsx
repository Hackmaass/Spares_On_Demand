import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { NoDrawing } from "@/features/diagram/thumb";
import { Viewer } from "@/features/diagram/viewer";
import { cartLines, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, bikeLabel, configById, describeBike } from "@/server/bike";
import { qtyByPart } from "@/server/cart";
import { figureById, sectionLabel, sourceRef } from "@/server/catalog";
import { drawingUrl } from "@/server/catalog/drawings";
import { assembliesContaining, figureRows } from "@/server/catalog/figure-view";

type Props = { params: Promise<{ configId: string; figureId: string }>; searchParams: Promise<{ h?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { configId, figureId } = await params;
  const config = configById(configId);
  const figure = figureById(configId, figureId);
  if (!config || !figure) return { title: s.notFound.title };
  const section = sectionLabel(configId, figureId);
  const label = bikeLabel(config);
  const numbers = new Set(figure.items.flatMap((i) => (i.partNo ? [i.partNo] : [])));
  return { title: `${section}, ${label}`, description: s.seo.figure(section, label, numbers.size, figure.drawings.length > 0) };
}

export default async function FigurePage({ params, searchParams }: Props) {
  const { configId, figureId } = await params;
  const config = configById(configId);
  const figure = figureById(configId, figureId);
  if (!config || !figure) notFound();
  const { h } = await searchParams;
  const saved = await savedBike();
  const bike = describeBike(saved);
  const title = sectionLabel(configId, figureId);
  const drawings = figure.drawings.flatMap((d) => {
    const url = drawingUrl(configId, d.file);
    return url ? [{ url, width: d.width, height: d.height, callouts: d.callouts }] : [];
  });
  const containing = Object.fromEntries(drawings.flatMap((d) => d.callouts).map((c) => [c.key, assembliesContaining(figure, c.key)]));
  return (
    <div className="shell">
      <Crumbs items={[{ label: bikeLabel(config), href: `/bike/${configId}` }, { label: s.diagrams.title, href: `/bike/${configId}/diagrams` }, { label: title }]} />
      <h1 className="h1 mb-3">{title}</h1>
      {bike && bike.configId !== configId && <p className="mb-3 rounded-card bg-check-tint p-3 text-check">{s.diagrams.otherBike(bike.label)}</p>}
      {!drawings.length && <div className="mb-3"><NoDrawing /></div>}
      <Viewer
        key={`${configId}/${figure.id}`}
        title={title}
        rows={figureRows(configId, figure, bikeContext(saved))}
        containing={containing}
        inCart={qtyByPart(await cartLines())}
        initial={typeof h === "string" ? h.slice(0, 4) : undefined}
        drawings={drawings}
      />
      <p className="mt-3 text-sm text-dim">{s.part.source(sourceRef(configId))}</p>
    </div>
  );
}
