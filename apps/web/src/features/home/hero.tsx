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
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const restart = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    let timer: ReturnType<typeof setInterval> | undefined;

    const draw = () => {
      const box = el.parentElement!.getBoundingClientRect();
      const wide = box.width >= 1024;
      // whole-number scaling keeps every pixel square
      const scale = wide ? Math.max(3, Math.round(box.width / 300)) : 2;
      const w = Math.ceil(box.width / scale);
      const h = Math.ceil(box.height / scale);
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        el.style.width = `${w * scale}px`;
        el.style.height = `${h * scale}px`;
        el.parentElement!.style.setProperty("--art-px", `${scale}px`);
      }
      drawScene(ctx, w, h, { frame, paint: paintRef.current ?? "none", flash: frame < flashUntil.current && frame % 2 === 0, bikeX: Math.round(w * (wide ? 0.72 : 0.52)) });
    };
    redraw.current = () => {
      flashUntil.current = still || pausedRef.current ? 0 : frame + 6;
      draw();
    };

    const run = () => {
      clearInterval(timer);
      if (!still && !pausedRef.current && visible && !document.hidden) timer = setInterval(() => { frame++; draw(); }, 70);
    };
    restart.current = run;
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

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    restart.current();
  };

  return (
    <section className="relative isolate overflow-hidden border-b-2 border-line lg:min-h-[min(46rem,calc(100dvh-6.5rem))]">
      <div className="shell relative z-10 pt-3 lg:pt-10">
        <h1 data-thesis className="pixel text-[clamp(3rem,14vw,6rem)] uppercase [text-shadow:0_0_18px_rgb(255_200_61/0.35)]">
          <span className="block text-gold">{s.home.headline[0]}</span>{" "}
          <span className="block">{s.home.headline[1]}</span>
        </h1>
        <p className="mt-2 max-w-md font-medium text-ink md:text-lg lg:mt-3">{s.home.sub}</p>
        <div className="mt-3 flex flex-col items-start gap-2 md:flex-row md:items-center md:gap-3 lg:mt-6">
          <form action="/search" role="search" className="flex w-full gap-2 md:w-[26rem]">
            <label htmlFor="q-hero" className="sr-only">{s.header.searchLabel}</label>
            <input id="q-hero" name="q" type="search" maxLength={80} placeholder={s.home.placeholder} enterKeyHint="search" className="field min-h-14 min-w-0 flex-1 text-lg" />
            <button data-action className="btn btn-gold min-h-14">
              <PixelIcon name="search" size={18} />
              {s.home.find}
            </button>
          </form>
          {/* on a phone the Drawings tab does this job, and the tank picker needs the room */}
          <Link href={`/bike/${GT650.id}/diagrams`} className="btn btn-ghost max-md:hidden">
            <PixelIcon name="drawing" size={18} />
            {s.home.drawings}
          </Link>
        </div>
      </div>

      <div className="relative mt-2 h-40 md:h-56 lg:absolute lg:inset-0 lg:z-0 lg:mt-0 lg:h-auto">
        {/* the CSS sky shows before the script runs, and if it never does */}
        <div className="night-sky absolute inset-0 overflow-hidden" aria-hidden="true">
          <canvas ref={canvas} className="absolute bottom-0 left-0 [image-rendering:pixelated]" />
          <div className="scanlines pointer-events-none absolute inset-0" />
          {/* keeps the headline readable over the scene */}
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-night via-night/55 via-30% to-transparent to-65% lg:block" />
        </div>
        <button type="button" onClick={togglePause} aria-label={paused ? s.home.play : s.home.pause} className="btn btn-quiet absolute right-2 bottom-2 w-12 px-0 motion-reduce:hidden">
          <PixelIcon name={paused ? "play" : "pause"} size={16} />
        </button>
      </div>

      <div className="relative z-10 border-t-2 border-line bg-night lg:absolute lg:top-8 lg:right-0 lg:border-0 lg:bg-transparent lg:pr-[max(1rem,calc((100vw-76rem)/2+1rem))]">
        <form action={saveBike} className="shell py-2 lg:w-auto lg:p-0">
          <fieldset>
            <legend className="pixel mb-1 text-2xl text-cyan uppercase">{s.home.tank}</legend>
            <div className="grid max-w-md grid-cols-5 gap-1 lg:gap-2">
              {COLOURS.map((c) => (
                <button key={c.id} name="colour" value={c.id} onClick={() => select(c.id)} aria-pressed={paint === c.id}
                  className={`btn min-w-0 flex-col gap-1 px-0 py-0.5 text-xs leading-tight whitespace-normal lg:w-[4.5rem] ${paint === c.id ? "btn-ghost" : "btn-quiet"}`}>
                  <span className="swatch" style={{ background: c.swatch }} aria-hidden="true" />
                  <span>{c.name}</span>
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
