"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { FitChip } from "@/components/fit";
import { PixelIcon } from "@/components/pixel-icon";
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

export function Viewer({ title, rows, drawing, containing, initial }: {
  title: string; rows: ViewRow[]; drawing: Drawing | null; containing: Record<string, string[]>; initial?: string;
}) {
  const [selected, setSelected] = useState<string | undefined>(initial);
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
  const members = rows.find((r) => r.key === selected)?.members ?? [];
  const lit = (key: string) => !!selected && (same(key, selected) || members.some((m) => same(m, key)));
  const orphan = selected && !rows.some((r) => same(r.key, selected));

  const select = (key: string, scroll: boolean) => {
    setSelected(key);
    const url = new URL(window.location.href);
    url.searchParams.set("h", key);
    window.history.replaceState(null, "", url);
    if (scroll && sideBySide()) list.current?.querySelector(`[data-row="${CSS.escape(key)}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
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
    <div className={drawing ? "grid gap-6 xl:grid-cols-[3fr_2fr]" : ""}>
      {drawing && (
        <div className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm text-dim">{drawing.callouts.length ? "" : s.diagrams.noHotspots}</p>
            <div className="flex gap-1">
              <button type="button" className="btn btn-quiet w-12 px-0" onClick={() => zoomBy(-0.5)} disabled={zoom !== null && zoom <= 1} aria-label={s.diagrams.zoomOut}><PixelIcon name="minus" size={14} /></button>
              <button type="button" className="btn btn-quiet w-12 px-0" onClick={() => zoomBy(0.5)} disabled={zoom !== null && zoom >= 4} aria-label={s.diagrams.zoomIn}><PixelIcon name="plus" size={14} /></button>
            </div>
          </div>
          {/* default touch-action: one finger pans, two fingers pinch */}
          <div ref={frame} className="max-h-[40dvh] overflow-auto border-2 border-line bg-white sm:max-h-[70dvh]">
            <div className={`relative ${zoom === null ? "w-[300%] sm:w-full" : ""}`} style={zoom === null ? undefined : { width: `${zoom * 100}%` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local-only file, not for the image optimiser */}
              <img src={drawing.url} alt={`Exploded drawing: ${title}`} width={drawing.width} height={drawing.height} className="h-auto w-full" />
              {drawing.callouts.map((c, i) => (
                <button key={i} type="button" ref={(el) => { spots.current[i] = el; }} onClick={() => select(c.key, true)} onKeyDown={(e) => arrows(e, i)}
                  aria-label={s.diagrams.hotspot(c.key)} aria-pressed={lit(c.key)} tabIndex={(selected ? same(c.key, selected) : i === 0) ? 0 : -1}
                  // 40px: neighbouring keys sit closer than 48px; each row below has a full-size button for the same key
                  className="absolute size-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer border-2 border-transparent hover:border-red aria-pressed:border-red aria-pressed:bg-gold/55 sm:size-8"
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
          {/* narrower screens: the chosen part stays in reach, so choosing a number never scrolls the drawing away */}
          {chosen?.partNo && chosen.sellerId && chosen.price !== null && (
            <div className="buybar flex items-center gap-3 lg:border-2 lg:border-gold lg:p-2 xl:hidden">
              <p className="min-w-0 flex-1 leading-tight">
                <span className="line-clamp-2 font-semibold break-words">{chosen.name}</span>
                <span className="partno mr-2 text-sm text-dim">{chosen.partNo}</span>
                {(chosen.state === "NO" || chosen.state === "CHECK") && <FitChip state={chosen.state} />}
              </p>
              <span className="font-bold">{formatINR(chosen.price)}</span>
              <AddToCart key={chosen.id} partNo={chosen.partNo} sellerId={chosen.sellerId} qty={chosen.qty} name={chosen.name} compact />
            </div>
          )}
        </div>
      )}

      <ol ref={list} className="row-list min-w-0 border-y-2 border-line">
        {rows.map((r) => (
          <li key={r.id} data-row={r.key} className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-1 py-3 ${lit(r.key) ? "bg-panel2 outline-2 -outline-offset-2 outline-gold" : ""}`}>
            <button type="button" onClick={() => select(r.key, false)} aria-label={s.diagrams.hotspot(r.key)} aria-pressed={lit(r.key)}
              className="pixel grid size-12 shrink-0 cursor-pointer place-items-center border-2 border-line text-2xl aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-night">
              {r.key}
            </button>
            <div className="min-w-0 flex-1 basis-44">
              {r.slug ? (
                <Link href={`/parts/${r.slug}`} className="inline-flex min-h-12 items-center font-semibold break-words hover:text-cyan">{r.name}</Link>
              ) : (
                <span className="font-semibold">{r.name}</span>
              )}
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dim">
                <span className="partno">{r.partNo}</span>
                <span>{s.diagrams.columns.qty} {r.qty}</span>
                {r.members.length > 0 && <span>{s.diagrams.assembly(r.members.length)}</span>}
                {(r.state === "NO" || r.state === "CHECK") && <FitChip state={r.state} />}
              </p>
            </div>
            {r.partNo && r.sellerId && r.price !== null && (
              <div className="ml-auto flex items-center gap-3">
                <span className="text-right">
                  <span className="block font-bold">{formatINR(r.price)}</span>
                  <span className="text-xs text-dim">{s.demo.price}</span>
                </span>
                <AddToCart partNo={r.partNo} sellerId={r.sellerId} qty={r.qty} name={r.name} compact />
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
