"use client";

import { ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { FitChip } from "@/components/fit";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import type { Callout } from "@/server/catalog";
import type { ViewRow } from "@/server/catalog/figure-view";

type Drawing = { url: string; width: number; height: number; callouts: Callout[] };

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
// matches the sm and xl classes below
const onPhone = () => window.matchMedia("(width < 40rem)").matches;
const sideBySide = () => window.matchMedia("(width >= 80rem)").matches;
const PHONE_ZOOM = 3;

/** One key's action: add when the fit is certain, otherwise open the part and decide there. */
function Action({ row, quiet = false }: { row: ViewRow; quiet?: boolean }) {
  if (!row.partNo || !row.sellerId || row.price === null) return null;
  return row.state === "FITS" ? (
    <AddToCart partNo={row.partNo} sellerId={row.sellerId} qty={row.qty} name={row.name} compact quiet={quiet} />
  ) : (
    <Link href={`/parts/${row.slug}`} className="btn btn-quiet" aria-label={`${s.buy.view}: ${row.name}`}>{s.buy.view}</Link>
  );
}

function InCart({ count }: { count?: number }) {
  if (!count) return null;
  return <Link href="/cart" className="link inline-flex min-h-12 items-center">{s.diagrams.inCart(count)}</Link>;
}

export function Viewer({ title, rows, drawings, containing, inCart, initial }: {
  title: string; rows: ViewRow[]; drawings: Drawing[]; containing: Record<string, string[]>; inCart: Record<string, number>; initial?: string;
}) {
  const [selected, setSelected] = useState<string | undefined>(initial);
  const [hovered, setHovered] = useState<string>();
  // a section may span several drawings: open the one that carries the linked key
  const [page, setPage] = useState(() => Math.max(0, drawings.findIndex((d) => d.callouts.some((c) => initial && same(c.key, initial)))));
  const drawing = drawings[page];
  // null: not chosen yet, so CSS opens it zoomed in on a phone and whole on a wider screen
  const [zoom, setZoom] = useState<number | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);

  // arriving with ?h=: put that key in the middle of the drawing, and its row on screen when side by side
  useEffect(() => {
    const el = frame.current;
    const spot = drawing?.callouts.find((c) => initial && same(c.key, initial));
    if (el) {
      el.scrollLeft = (spot?.x ?? 0.5) * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = (spot?.y ?? 0.5) * el.scrollHeight - el.clientHeight / 2;
    }
    if (initial && (!drawing || sideBySide())) list.current?.querySelector(`[data-row="${CSS.escape(initial)}"]`)?.scrollIntoView({ block: "center" });
  }, [drawing, initial]);

  const zoomBy = (d: number) => setZoom((z) => Math.min(4, Math.max(1, (z ?? (onPhone() ? PHONE_ZOOM : 1)) + d)));
  const chosen = rows.find((r) => selected && same(r.key, selected));
  const versions = selected ? rows.filter((r) => same(r.key, selected) && r.partNo).length : 0;
  // an assembly key also marks the keys it is made of
  const covers = (from: string | undefined, key: string) =>
    !!from && (same(key, from) || (rows.find((r) => r.key === from)?.members.some((m) => same(m, key)) ?? false));
  const lit = (key: string) => covers(selected, key);
  // mouse only: a tap would leave the preview stuck on a phone
  const preview = (key: string) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setHovered(key); },
    onPointerLeave: () => setHovered(undefined),
  });
  const orphan = selected && !rows.some((r) => same(r.key, selected));

  const select = (key: string, scroll: boolean) => {
    setSelected(key);
    const url = new URL(window.location.href);
    url.searchParams.set("h", key);
    window.history.replaceState(null, "", url);
    if (scroll && sideBySide()) list.current?.querySelector(`[data-row="${CSS.escape(key)}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const arrows = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step || !drawing) return;
    e.preventDefault();
    const next = (i + step + drawing.callouts.length) % drawing.callouts.length;
    spots.current[next]?.focus();
    select(drawing.callouts[next].key, false);
  };

  return (
    <div className={drawing ? "grid gap-4 xl:grid-cols-[3fr_2fr]" : ""}>
      {drawing && (
        <div className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1">
              {drawings.length > 1 && drawings.map((d, i) => (
                <button key={d.url} type="button" className="btn btn-quiet w-12 px-0 aria-pressed:border-accent aria-pressed:text-accent" aria-pressed={i === page} aria-label={`${title} ${i + 1}`} onClick={() => setPage(i)}>{i + 1}</button>
              ))}
              {!drawing.callouts.length && <p className="text-sm text-dim">{s.diagrams.noHotspots}</p>}
            </div>
            <div className="ml-auto flex gap-1">
              <button type="button" className="btn btn-quiet w-12 px-0" onClick={() => zoomBy(-0.5)} disabled={zoom !== null && zoom <= 1} aria-label={s.diagrams.zoomOut}><ZoomOut aria-hidden="true" className="size-5" /></button>
              <button type="button" className="btn btn-quiet w-12 px-0" onClick={() => zoomBy(0.5)} disabled={zoom !== null && zoom >= 4} aria-label={s.diagrams.zoomIn}><ZoomIn aria-hidden="true" className="size-5" /></button>
            </div>
          </div>
          {/* default touch-action: one finger pans, two fingers pinch */}
          <div ref={frame} className="card max-h-[40dvh] overflow-auto sm:max-h-[70dvh]">
            <div className={`relative ${zoom === null ? "w-[300%] sm:w-full" : ""}`} style={zoom === null ? undefined : { width: `${zoom * 100}%` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local-only file, not for the image optimiser */}
              <img src={drawing.url} alt={s.diagrams.alt(title)} width={drawing.width} height={drawing.height} className="h-auto w-full" />
              {drawing.callouts.map((c, i) => (
                <button key={i} type="button" ref={(el) => { spots.current[i] = el; }} onClick={() => select(c.key, true)} onKeyDown={(e) => arrows(e, i)}
                  {...preview(c.key)}
                  aria-label={s.diagrams.hotspot(c.key)} aria-pressed={lit(c.key)} tabIndex={(selected ? same(c.key, selected) : i === 0) ? 0 : -1}
                  // 40px: neighbouring keys sit closer than 48px; each row below has a full-size button for the same key
                  className={`absolute size-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 aria-pressed:border-accent aria-pressed:bg-accent/20 pointer-fine:size-8 ${covers(hovered, c.key) ? "border-accent bg-accent/20" : "border-transparent"}`}
                  style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }} />
              ))}
            </div>
          </div>
          <p aria-live="polite" className="mt-2 min-h-6">
            {orphan && (
              <>
                <span className="font-semibold">{s.diagrams.inside(selected)}</span>{" "}
                {containing[selected]?.length ? (
                  containing[selected].map((a) => (
                    <button key={a} type="button" className="link mr-3 min-h-12 cursor-pointer" onClick={() => select(a, true)}>{s.diagrams.comesIn(a)}</button>
                  ))
                ) : (
                  <span className="text-dim">{s.diagrams.askUs}</span>
                )}
              </>
            )}
          </p>
          {/* narrower screens: the chosen part stays in reach. With several versions on one key, choose in the list. */}
          {chosen && versions === 1 && chosen.price !== null && (
            <div className="buybar flex items-center gap-3 xl:hidden">
              <p className="min-w-0 flex-1 leading-tight">
                <span className="line-clamp-1 font-semibold break-words">{chosen.name}</span>
                <span className="partno mr-2 text-sm text-dim">{chosen.partNo}</span>
                {SHOW_PRICES && <span className="font-semibold">{formatINR(chosen.price)}</span>}
              </p>
              <InCart count={chosen.partNo ? inCart[chosen.partNo] : 0} />
              <Action key={chosen.id} row={chosen} />
            </div>
          )}
        </div>
      )}

      <ol ref={list} className="card row-list min-w-0 self-start">
        {rows.map((r) => (
          <li key={r.id} data-row={r.key} {...preview(r.key)} className={`flex flex-wrap items-center gap-x-3 gap-y-2 p-3 ${lit(r.key) ? "bg-accent-tint" : covers(hovered, r.key) ? "bg-ground" : ""}`}>
            <button type="button" onClick={() => select(r.key, false)} aria-label={s.diagrams.hotspot(r.key)} aria-pressed={lit(r.key)}
              className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border border-edge bg-surface font-semibold aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white">
              {r.key}
            </button>
            <div className="min-w-0 flex-1 basis-44">
              {r.slug ? (
                <Link href={`/parts/${r.slug}`} className="inline-flex min-h-12 min-w-12 items-center font-semibold break-words hover:text-accent">{r.name}</Link>
              ) : (
                <span className="font-semibold">{r.name}</span>
              )}
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                <span className="partno">{r.partNo}</span>
                <span>{s.diagrams.columns.qty} {r.qty}</span>
                {r.members.length > 0 && <span>{s.diagrams.assembly(r.members.length)}</span>}
                {(r.state === "NO" || r.state === "CHECK") && <FitChip state={r.state} splitAttr={r.splitAttr} />}
                <InCart count={r.partNo ? inCart[r.partNo] : 0} />
              </p>
              {r.remarks && <p className="mt-1 text-sm text-dim">{r.remarks}</p>}
            </div>
            {r.price !== null && (
              <div className="ml-auto flex items-center gap-3">
                {SHOW_PRICES && (
                  <span className="text-right">
                    <span className="block font-bold">{formatINR(r.price)}</span>
                    <span className="text-xs text-dim">{s.demo.price}</span>
                  </span>
                )}
                <Action row={r} quiet />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
