"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveBike } from "@/app/actions";
import { PixelIcon } from "@/components/pixel-icon";
import { s } from "@/lib/strings";
import { colourName, COLOURS, GT650, type ColourId } from "@/server/bike";
import { drawScene } from "./ride-scene";

export function Hero({ colourId }: { colourId?: ColourId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paint, setPaint] = useState<ColourId | undefined>(colourId);
  const [picked, setPicked] = useState(false);
  const paintRef = useRef<ColourId | undefined>(colourId);
  const flashUntil = useRef(0);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    let timer: ReturnType<typeof setInterval> | undefined;

    const draw = () => {
      const box = el.parentElement!.getBoundingClientRect();
      const wide = box.width >= 768;
      // whole-number scaling keeps every pixel square
      const scale = wide ? Math.max(3, Math.round(box.width / 300)) : 2;
      const w = Math.ceil(box.width / scale);
      const h = Math.ceil(box.height / scale);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        el.style.width = `${w * scale}px`;
        el.style.height = `${h * scale}px`;
      }
      drawScene(ctx, w, h, { frame, paint: paintRef.current ?? "none", flash: frame < flashUntil.current && frame % 2 === 0, bikeX: Math.round(w * (wide ? 0.72 : 0.52)) });
    };
    redraw.current = () => {
      flashUntil.current = still ? 0 : frame + 6;
      draw();
    };

    const run = () => {
      clearInterval(timer);
      if (!still && visible && !document.hidden) timer = setInterval(() => { frame++; draw(); }, 70);
    };
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    const resized = new ResizeObserver(draw);
    seen.observe(el);
    resized.observe(el.parentElement!);
    document.addEventListener("visibilitychange", run);
    draw();
    run();
    return () => {
      clearInterval(timer);
      seen.disconnect();
      resized.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  const select = (id: ColourId) => {
    paintRef.current = id;
    setPaint(id);
    setPicked(true);
    redraw.current();
  };

  return (
    <section className="relative isolate overflow-hidden border-b-2 border-line md:min-h-[min(46rem,calc(100dvh-6.5rem))]">
      <div className="shell relative z-10 pt-5 md:pt-10">
        <h1 data-thesis className="pixel text-[clamp(3.25rem,15vw,6rem)] [text-shadow:0_0_18px_rgb(255_200_61/0.35)]">
          <span className="block text-gold">{s.home.headline[0]}</span>{" "}
          <span className="block">{s.home.headline[1]}</span>
        </h1>
        <p className="mt-2 max-w-md text-lg font-medium text-ink md:mt-3">{s.home.sub}</p>
        <div className="mt-4 max-w-xl md:mt-6">
          <form action="/search" role="search" className="flex gap-2">
            <label htmlFor="q-hero" className="sr-only">{s.header.searchLabel}</label>
            <input id="q-hero" name="q" type="search" maxLength={80} placeholder={s.home.placeholder} enterKeyHint="search" className="field min-h-14 min-w-0 flex-1 text-lg" />
            <button data-action className="btn btn-gold min-h-14">
              <PixelIcon name="search" size={18} />
              {s.home.find}
            </button>
          </form>
          <Link href={`/bike/${GT650.id}/diagrams`} className="btn btn-ghost mt-2">
            <PixelIcon name="drawing" size={18} />
            {s.home.drawings}
          </Link>
        </div>
      </div>

      <div className="relative mt-3 h-56 md:absolute md:inset-0 md:-z-0 md:mt-0 md:h-auto" aria-hidden="true">
        <canvas ref={canvas} className="absolute bottom-0 left-0 [image-rendering:pixelated]" />
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0_3px,rgb(0_0_0/0.22)_3px_4px)]" />
        {/* keeps the headline readable over the scene */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-night via-night/60 to-transparent to-55% md:block" />
      </div>

      <div className="relative z-10 border-t-2 border-line bg-night md:absolute md:right-0 md:top-8 md:border-0 md:bg-transparent md:pr-[max(1rem,calc((100vw-76rem)/2+1rem))]">
        <form action={saveBike} className="shell py-3 md:w-auto md:p-0">
          <fieldset>
            <legend className="pixel mb-2 text-2xl text-cyan">{s.home.tank}</legend>
            <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 py-1">
              {COLOURS.map((c) => (
                <button key={c.id} name="colour" value={c.id} onClick={() => select(c.id)} aria-pressed={paint === c.id} aria-label={c.name} title={c.name}
                  className={`btn shrink-0 snap-start px-1 ${paint === c.id ? "btn-ghost" : "btn-quiet"}`}>
                  <span className="swatch" style={{ background: c.swatch }} aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>
          <p role="status" className="mt-1 text-sm font-semibold">
            {paint ? (picked ? s.home.tankSaved(colourName(paint)) : colourName(paint)) : s.home.tankHint}
          </p>
        </form>
      </div>
    </section>
  );
}
