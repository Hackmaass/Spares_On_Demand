"use client";

import { ChevronLeft, ChevronRight, Maximize, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { s } from "@/lib/strings";
import type { Callout } from "@/server/catalog";
import { clamp } from "./zoom-math";
import { ZoomSurface, type Swipe, type ZoomHandle } from "./zoom-surface";

type Drawing = { url: string; width: number; height: number; callouts: Callout[] };

/** Calls a render prop from a component of its own, so the picker it is handed can use refs. */
const Slot = ({ render, pick }: { render: (pick: (key: string) => void) => ReactNode; pick: (key: string) => void }) => render(pick);

const PEEK = 140; // handle, and the chosen part with its one action
const BAR = "calc(3.5rem + env(safe-area-inset-top, 0px))";
const SNAP = "height 180ms cubic-bezier(0.165, 0.84, 0.44, 1)"; // release only; while the finger is down the sheet is the finger
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The drawing full screen, the way a photo opens: pinch, double-tap, drag, flick sideways for the next drawing,
 * flick down to close. Under it a sheet with three heights (the chosen part, half the list, the whole list).
 */
export function Lightbox({ title, drawings, page, setPage, selected, lit, select, versions, onClose, summary, list }: {
  title: string; drawings: Drawing[]; page: number; setPage: (i: number) => void; selected?: string;
  lit: (key: string) => boolean; select: (key: string) => void; versions: (key: string) => number;
  onClose: () => void; summary: ReactNode; list: (pick: (key: string) => void) => ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const zoom = useRef<ZoomHandle>(null);
  const sheet = useRef<HTMLElement>(null);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const pending = useRef<string | undefined>(selected); // a key to bring to the middle once its drawing is on screen
  const [snap, setSnap] = useState(0);
  const drawing = drawings[page];

  // a native modal: Esc, focus kept inside, focus handed back to the button that opened it
  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
  }, []);

  // Back closes the drawing, like closing a photo. The timer keeps a dev double-mount from pushing twice.
  useEffect(() => {
    let pushed = false;
    let popped = false;
    const timer = window.setTimeout(() => { window.history.pushState(window.history.state, "", window.location.href); pushed = true; }, 0);
    const pop = () => { popped = true; onClose(); };
    window.addEventListener("popstate", pop);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("popstate", pop);
      if (pushed && !popped) window.history.back();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onClose is only the parent closing it
  }, []);

  const spot = (key: string) => drawing?.callouts.find((c) => same(c.key, key));
  useEffect(() => {
    const key = pending.current;
    if (!key) return;
    pending.current = undefined;
    const c = spot(key);
    if (c) zoom.current?.focus(c.x, c.y, 2.5);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the drawing on screen changes
  }, [page]);

  const heights = () => [PEEK, Math.round(window.innerHeight * 0.5), window.innerHeight - 80];
  const settle = (i: number) => {
    const el = sheet.current!;
    if (!calm()) el.style.transition = SNAP;
    window.setTimeout(() => { el.style.transition = ""; }, 200);
    el.style.height = `${heights()[i]}px`;
    setSnap(i);
  };

  const pick = (key: string) => {
    select(key);
    const at = drawings.findIndex((d) => d.callouts.some((c) => same(c.key, key)));
    if (at >= 0) {
      pending.current = key;
      if (at !== page) setPage(at);
      else { const c = spot(key); if (c) zoom.current?.focus(c.x, c.y, 2.5); }
    }
    settle(0); // like Maps: choosing from the list hands the screen back to the drawing
  };
  const pin = (key: string) => {
    select(key);
    if (versions(key) > 1) settle(1); // several versions: the choice is in the list
  };
  const onSwipe = (dir: Swipe) => {
    if (dir === "down") dialog.current?.close();
    else if (dir === "next" && page < drawings.length - 1) setPage(page + 1);
    else if (dir === "prev" && page > 0) setPage(page - 1);
  };

  // dragging the handle: the sheet's height is the finger's
  const drag = useRef<{ y0: number; h0: number; y: number; t: number; v: number; moved: boolean } | null>(null);
  const grab = (e: React.PointerEvent) => {
    const el = sheet.current!;
    el.style.transition = "";
    drag.current = { y0: e.clientY, h0: el.getBoundingClientRect().height, y: e.clientY, t: e.timeStamp, v: 0, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragTo = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientY - d.y0) < 6) return;
    d.moved = true;
    const [low, , high] = heights();
    d.v = (e.clientY - d.y) / Math.max(1, e.timeStamp - d.t);
    d.y = e.clientY; d.t = e.timeStamp;
    sheet.current!.style.height = `${clamp(d.h0 + d.y0 - e.clientY, low, high)}px`;
  };
  const drop = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) return settle(snap === 2 ? 0 : snap + 1);
    const hs = heights();
    const projected = sheet.current!.getBoundingClientRect().height - d.v * 160; // a flick carries it on
    settle(hs.reduce((best, h, i) => (Math.abs(h - projected) < Math.abs(hs[best] - projected) ? i : best), 0));
  };

  const arrows = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step || !drawing) return;
    e.preventDefault();
    const next = (i + step + drawing.callouts.length) % drawing.callouts.length;
    pins.current[next]?.focus();
    select(drawing.callouts[next].key);
  };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") zoom.current?.zoomBy(1.5);
    else if (e.key === "-") zoom.current?.zoomBy(1 / 1.5);
    else if (e.key === "0") zoom.current?.reset();
  };

  const tool = "grid size-12 cursor-pointer place-items-center rounded-card border border-white/30 bg-bar text-white";
  return (
    <dialog ref={dialog} onClose={onClose} onKeyDown={keys} aria-label={title} className="m-0 block h-dvh max-h-none w-dvw max-w-none overflow-hidden border-0 bg-bar p-0 text-white">
      <header className="absolute inset-x-0 top-0 flex items-center gap-1 bg-bar px-1 pt-[env(safe-area-inset-top,0px)]" style={{ height: BAR }}>
        <button type="button" className="grid size-12 shrink-0 cursor-pointer place-items-center" onClick={() => dialog.current?.close()} aria-label={s.diagrams.close}><X aria-hidden="true" className="size-6" /></button>
        <p className="min-w-0 flex-1 truncate font-semibold">{title}</p>
        {drawings.length > 1 && (
          <div className="flex items-center">
            <button type="button" className="grid size-12 cursor-pointer place-items-center disabled:opacity-40" disabled={page === 0} onClick={() => setPage(page - 1)} aria-label={s.diagrams.previous}><ChevronLeft aria-hidden="true" className="size-5" /></button>
            <span className="min-w-12 text-center text-sm">{s.diagrams.pageOf(page + 1, drawings.length)}</span>
            <button type="button" className="grid size-12 cursor-pointer place-items-center disabled:opacity-40" disabled={page === drawings.length - 1} onClick={() => setPage(page + 1)} aria-label={s.diagrams.next}><ChevronRight aria-hidden="true" className="size-5" /></button>
          </div>
        )}
      </header>

      <div className="absolute inset-x-0" style={{ top: BAR, bottom: PEEK }}>
        <ZoomSurface key={page} width={drawing.width} height={drawing.height} onSwipe={onSwipe} handle={zoom}>
          {/* white paper on the dark: the way a photo sits on its viewer */}
          {/* eslint-disable-next-line @next/next/no-img-element -- local-only file, not for the image optimiser */}
          <img src={drawing.url} alt={s.diagrams.altBig(title)} draggable={false} className="pointer-events-none block size-full max-w-none bg-white select-none" />
          {drawing.callouts.map((c, i) => (
            <button key={i} type="button" ref={(el) => { pins.current[i] = el; }} className="pin" style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }}
              aria-label={s.diagrams.hotspot(c.key)} aria-pressed={lit(c.key)} onClick={() => pin(c.key)} onKeyDown={(e) => arrows(e, i)}
              tabIndex={(selected ? same(c.key, selected) : i === 0) ? 0 : -1} />
          ))}
        </ZoomSurface>
        <div className="absolute right-3 bottom-3 flex flex-col gap-2">
          <button type="button" className={tool} onClick={() => zoom.current?.zoomBy(1.5)} aria-label={s.diagrams.zoomIn}><ZoomIn aria-hidden="true" className="size-5" /></button>
          <button type="button" className={tool} onClick={() => zoom.current?.zoomBy(1 / 1.5)} aria-label={s.diagrams.zoomOut}><ZoomOut aria-hidden="true" className="size-5" /></button>
          <button type="button" className={tool} onClick={() => zoom.current?.reset()} aria-label={s.diagrams.fit}><Maximize aria-hidden="true" className="size-5" /></button>
        </div>
      </div>

      <section ref={sheet} aria-label={s.diagrams.parts} className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden border-t-4 border-accent bg-surface text-ink shadow-sheet" style={{ height: PEEK }}>
        <div role="button" tabIndex={0} aria-expanded={snap > 0} aria-label={snap === 2 ? s.diagrams.sheetLess : s.diagrams.sheetMore}
          className="grid h-12 shrink-0 cursor-grab touch-none place-items-center"
          onPointerDown={grab} onPointerMove={dragTo} onPointerUp={drop} onPointerCancel={drop}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); settle(snap === 2 ? 0 : snap + 1); } }}>
          <span className="h-1 w-10 rounded-full bg-edge" />
        </div>
        {/* fixed height (PEEK less the handle), so the lowest height never shows the top of the list */}
        <div className="h-23 shrink-0 overflow-hidden px-3">{summary}</div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-line px-3 pb-[env(safe-area-inset-bottom,0px)]"><Slot render={list} pick={pick} /></div>
      </section>
    </dialog>
  );
}
