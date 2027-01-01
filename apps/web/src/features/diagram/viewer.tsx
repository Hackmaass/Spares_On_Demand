"use client";

import { Maximize2 } from "lucide-react";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { FitChip } from "@/components/fit";
import { SHOW_PRICES } from "@/lib/flags";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";
import type { Callout } from "@/server/catalog";
import type { ViewRow } from "@/server/catalog/figure-view";
import { Lightbox } from "./lightbox";

type Drawing = { url: string; width: number; height: number; callouts: Callout[] };

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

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
  const [open, setOpen] = useState(false);
  const drawing = drawings[page];
  const list = useRef<HTMLOListElement>(null);
  const spots = useRef<(HTMLButtonElement | null)[]>([]);

  // arriving with ?h=: that key's row on screen
  useEffect(() => {
    if (initial) list.current?.querySelector(`[data-row="${CSS.escape(initial)}"]`)?.scrollIntoView({ block: "center" });
  }, [initial]);

  const chosen = rows.find((r) => selected && same(r.key, selected));
  const versionsOf = (key: string) => rows.filter((r) => same(r.key, key) && r.partNo).length;
  const versions = selected ? versionsOf(selected) : 0;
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
    // keep the history entry's own state: the full-screen drawing relies on it for the Back button
    window.history.replaceState(window.history.state, "", url);
    if (scroll) list.current?.querySelector(`[data-row="${CSS.escape(key)}"]`)?.scrollIntoView({ block: "nearest" });
  };
  const showOn = (key: string) => {
    select(key, false);
    const at = drawings.findIndex((d) => d.callouts.some((c) => same(c.key, key)));
    if (at >= 0) setPage(at);
    setOpen(true);
  };

  const arrows = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step || !drawing) return;
    e.preventDefault();
    const next = (i + step + drawing.callouts.length) % drawing.callouts.length;
    spots.current[next]?.focus();
    select(drawing.callouts[next].key, false);
  };

  const message = orphan ? (
    <p aria-live="polite">
      <span className="font-semibold">{s.diagrams.inside(selected)}</span>{" "}
      {containing[selected]?.length ? (
        containing[selected].map((a) => (
          <button key={a} type="button" className="link mr-3 min-h-12 cursor-pointer" onClick={() => select(a, true)}>{s.diagrams.comesIn(a)}</button>
        ))
      ) : (
        <span className="text-dim">{s.diagrams.askUs}</span>
      )}
    </p>
  ) : null;

  // what the full-screen sheet shows at its lowest height
  const summary = message ?? (!chosen ? (
    <p className="text-sm text-dim">{s.diagrams.tapNumber}</p>
  ) : versions > 1 ? (
    <p className="font-semibold">{s.diagrams.versions(versions)}</p>
  ) : (
    <div className="flex items-center gap-3">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent font-semibold text-white">{chosen.key}</span>
      <div className="min-w-0 flex-1 leading-tight">
        {chosen.slug ? <Link href={`/parts/${chosen.slug}`} className="line-clamp-2 font-semibold break-words">{chosen.name}</Link> : <span className="line-clamp-2 font-semibold">{chosen.name}</span>}
        <span className="flex flex-wrap items-center gap-x-3 text-sm text-dim">
          <span className="partno">{chosen.partNo}</span>
          {(chosen.state === "NO" || chosen.state === "CHECK") && <FitChip state={chosen.state} splitAttr={chosen.splitAttr} />}
          <InCart count={chosen.partNo ? inCart[chosen.partNo] : 0} />
        </span>
      </div>
      <Action key={chosen.id} row={chosen} />
    </div>
  ));

  return (
    <div className={drawing ? "grid gap-4 xl:grid-cols-[3fr_2fr]" : ""}>
      {drawing && (
        <div className="min-w-0 xl:sticky xl:top-[8.5rem] xl:self-start">
          <div className="mb-2 flex flex-wrap items-center gap-1">
            {drawings.length > 1 && drawings.map((d, i) => (
              <button key={d.url} type="button" className="btn btn-quiet w-12 px-0 aria-pressed:border-accent aria-pressed:text-accent" aria-pressed={i === page} aria-label={`${title} ${i + 1}`} onClick={() => setPage(i)}>{i + 1}</button>
            ))}
            {!drawing.callouts.length && <p className="text-sm text-dim">{s.diagrams.noHotspots}</p>}
          </div>
          {/* the whole drawing, no scrolling inside it. Tap it to open it full screen, like a photo. */}
          <div className="card relative mx-auto overflow-hidden" style={{ maxWidth: `min(100%, calc(75dvh * ${drawing.width} / ${drawing.height}))` }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local-only file, not for the image optimiser */}
            <img src={drawing.url} fetchPriority="high" alt={s.diagrams.alt(title)} width={drawing.width} height={drawing.height} className="block h-auto w-full" />
            <button type="button" className="absolute inset-0 cursor-zoom-in" aria-label={s.diagrams.open} onClick={() => setOpen(true)} />
            <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 flex items-center gap-1 rounded-card bg-bar px-2 py-1 text-sm font-semibold text-white">
              <Maximize2 className="size-4" />{s.diagrams.enlarge}
            </span>
            {/* on a phone the numbers are too small to hit: the tap opens the full-screen drawing, where each has its own ring */}
            {drawing.callouts.map((c, i) => (
              <button key={i} type="button" ref={(el) => { spots.current[i] = el; }} onClick={() => select(c.key, true)} onKeyDown={(e) => arrows(e, i)}
                {...preview(c.key)}
                aria-label={s.diagrams.hotspot(c.key)} aria-pressed={lit(c.key)} tabIndex={(selected ? same(c.key, selected) : i === 0) ? 0 : -1}
                className={`absolute size-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 aria-pressed:border-accent aria-pressed:bg-accent/20 max-sm:hidden pointer-fine:size-8 ${covers(hovered, c.key) ? "border-accent bg-accent/20" : "border-transparent"}`}
                style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }} />
            ))}
          </div>
          <div className="mt-2 min-h-6 max-sm:hidden">{message}</div>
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
                <Link href={`/parts/${r.slug}`} className="-my-3 block w-fit min-w-12 py-3 font-semibold break-words hover:text-accent">{r.name}</Link>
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
              {selected && same(r.key, selected) && drawings.some((d) => d.callouts.some((c) => same(c.key, r.key))) && (
                <button type="button" className="link inline-flex min-h-12 cursor-pointer items-center" onClick={() => showOn(r.key)}>{s.diagrams.showOn}</button>
              )}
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

      {open && drawing && (
        <Lightbox
          title={title} drawings={drawings} page={page} setPage={setPage} selected={selected} lit={lit} versions={versionsOf}
          select={(key) => select(key, false)} onClose={() => setOpen(false)} summary={summary}
          list={(pick) => (
            <ol className="row-list">
              {rows.map((r) => (
                <li key={r.id} className={`flex items-center gap-3 py-2 ${lit(r.key) ? "bg-accent-tint" : ""}`}>
                  <button type="button" onClick={() => pick(r.key)} aria-label={`${s.diagrams.hotspot(r.key)}: ${r.name}`} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-surface font-semibold">{r.key}</span>
                    <span className="min-w-0 leading-tight">
                      <span className="line-clamp-2 font-semibold break-words">{r.name}</span>
                      <span className="flex flex-wrap items-center gap-x-3 text-sm text-dim">
                        <span className="partno">{r.partNo}</span>
                        {(r.state === "NO" || r.state === "CHECK") && <FitChip state={r.state} splitAttr={r.splitAttr} />}
                      </span>
                    </span>
                  </button>
                  <Action row={r} quiet />
                </li>
              ))}
            </ol>
          )}
        />
      )}
    </div>
  );
}
