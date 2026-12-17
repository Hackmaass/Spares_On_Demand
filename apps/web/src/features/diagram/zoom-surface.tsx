"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type ReactNode, type Ref } from "react";
import { clamp, clampView, fitSize, focusView, maxZoom, zoomAt, type Fit, type View } from "./zoom-math";

export type ZoomHandle = {
  zoomBy(factor: number): void;
  reset(): void;
  /** Centre a point (0 to 1 across the drawing) at `scale`, in the box less `inset` px at the bottom. */
  focus(nx: number, ny: number, scale?: number, inset?: number): void;
};
export type Swipe = "next" | "prev" | "down";

const TAP_MS = 350;
const DOUBLE_TAP_MS = 300;
const SLOP = 8; // px a finger may wander and still be a tap, so a ring under it still gets the tap
const GLIDE = "transform 180ms cubic-bezier(0.165, 0.84, 0.44, 1)"; // double-tap and settle only; finger tracking has none
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A photo viewer's gestures for one drawing: pinch, two-finger pan, drag with momentum, double-tap, wheel.
 * At the whole-drawing view a sideways flick asks for the next or previous drawing and a downward one closes.
 * The transform is written straight to the element, never through React state, so nothing re-renders per move.
 * Children are placed over the drawing in its own units (left/top in %) and see `--s`, the current scale.
 */
export function ZoomSurface({ width, height, onSwipe, handle, children }: {
  width: number; height: number; onSwipe: (dir: Swipe) => void; handle?: Ref<ZoomHandle>; children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ s: 1, x: 0, y: 0 });
  const geo = useRef({ fit: { w: 0, h: 0 } as Fit, vw: 0, vh: 0, max: 4 });
  const swipe = useRef(onSwipe);
  useEffect(() => { swipe.current = onSwipe; });

  const paint = (v: View) => {
    const el = paper.current!;
    el.style.transform = `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    el.style.setProperty("--s", String(v.s));
  };
  const write = (v: View) => {
    view.current = v;
    paint(v);
  };
  const clampTo = (v: View) => clampView(v, geo.current.fit, { vw: geo.current.vw, vh: geo.current.vh }, geo.current.max);
  const set = (v: View) => write(clampTo(v));
  /** Move to a view with a short ease-out, or at once for people who asked for less motion. */
  const glide = (v: View) => {
    const el = paper.current!;
    if (!calm()) {
      el.style.transition = GLIDE;
      window.setTimeout(() => { el.style.transition = ""; }, 200);
    }
    set(v);
  };
  const toFit = () => clampTo({ s: 1, x: 0, y: 0 });

  const measure = () => {
    const el = box.current!;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    const fit = fitSize(width, height, { vw, vh });
    geo.current = { fit, vw, vh, max: maxZoom(width, fit.w, window.devicePixelRatio || 1) };
    paper.current!.style.width = `${fit.w}px`;
    paper.current!.style.height = `${fit.h}px`;
    set(view.current.s > 1 ? view.current : toFit());
  };

  useLayoutEffect(() => {
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box.current!);
    return () => watch.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one drawing per mount (the parent keys it)
  }, []);

  useImperativeHandle(handle, () => ({
    zoomBy: (f) => { const { s } = view.current; glide(zoomAt(view.current, geo.current.vw / 2, geo.current.vh / 2, clamp(s * f, 1, geo.current.max))); },
    reset: () => glide(toFit()),
    focus: (nx, ny, scale = 2.5, inset = 0) => glide(focusView(geo.current.fit, { vw: geo.current.vw, vh: geo.current.vh }, nx, ny, Math.min(scale, geo.current.max), inset)),
  }));

  useEffect(() => {
    const el = box.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch: { dist: number; cx: number; cy: number; from: View } | null = null;
    let one: { x0: number; y0: number; t0: number; lx: number; ly: number; lt: number; vx: number; vy: number; moved: boolean; lock?: "x" | "y" } | null = null;
    let lastTap = { t: 0, x: 0, y: 0 };
    let frame = 0;
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const stop = () => { cancelAnimationFrame(frame); if (paper.current) paper.current.style.transition = ""; };
    // the finger moves the drawing past the edge only as a swipe; the real view comes back on release
    const offset = (dx: number, dy: number) => paint({ ...view.current, x: view.current.x + dx, y: view.current.y + dy });

    const down = (e: PointerEvent) => {
      stop();
      pointers.set(e.pointerId, at(e));
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        one = null;
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, from: { ...view.current } };
        el.setPointerCapture(e.pointerId);
      } else if (pointers.size === 1) {
        const p = at(e);
        one = { x0: p.x, y0: p.y, t0: e.timeStamp, lx: p.x, ly: p.y, lt: e.timeStamp, vx: 0, vy: 0, moved: false };
      }
    };

    const move = (e: PointerEvent) => {
      if (!pointers.has(e.pointerId)) return;
      const p = at(e);
      pointers.set(e.pointerId, p);
      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const s = clamp(pinch.from.s * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.dist), 1, geo.current.max);
        const k = s / pinch.from.s;
        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2;
        // the drawing point first under the fingers stays under them, so two-finger pan comes free
        set({ s, x: cx - (pinch.cx - pinch.from.x) * k, y: cy - (pinch.cy - pinch.from.y) * k });
        return;
      }
      if (!one) return;
      const dx = p.x - one.lx;
      const dy = p.y - one.ly;
      if (!one.moved) {
        if (Math.hypot(p.x - one.x0, p.y - one.y0) < SLOP) return;
        one.moved = true;
        one.lock = Math.abs(p.x - one.x0) > Math.abs(p.y - one.y0) ? "x" : "y";
        el.setPointerCapture(e.pointerId); // only now: before this a tap must reach the ring under the finger
      }
      const dt = Math.max(1, e.timeStamp - one.lt);
      one.vx = 0.7 * one.vx + 0.3 * (dx / dt);
      one.vy = 0.7 * one.vy + 0.3 * (dy / dt);
      one.lx = p.x; one.ly = p.y; one.lt = e.timeStamp;
      if (view.current.s > 1.02) set({ ...view.current, x: view.current.x + dx, y: view.current.y + dy });
      else if (one.lock === "x") offset(p.x - one.x0, 0);
      else offset(0, Math.max(0, p.y - one.y0));
    };

    const coast = (vx: number, vy: number) => {
      let last = performance.now();
      const step = (now: number) => {
        const dt = now - last;
        last = now;
        const decay = Math.pow(0.95, dt / 16);
        vx *= decay; vy *= decay;
        set({ ...view.current, x: view.current.x + vx * dt, y: view.current.y + vy * dt });
        if (Math.hypot(vx, vy) > 0.03) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const up = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      if (pinch) {
        if (pointers.size >= 2) return;
        pinch = null;
        glide(view.current); // settle into the bounds
        const rest = [...pointers.values()][0]; // one finger stays: carry on panning with it
        one = rest ? { x0: rest.x, y0: rest.y, t0: e.timeStamp, lx: rest.x, ly: rest.y, lt: e.timeStamp, vx: 0, vy: 0, moved: true, lock: "x" } : null;
        return;
      }
      if (!one) return;
      const o = one;
      one = null;
      const p = at(e);
      if (!o.moved) {
        if (e.timeStamp - o.t0 > TAP_MS) return;
        // first tap acts at once (a ring selects); a second close by zooms in around it, or back out
        if (e.timeStamp - lastTap.t < DOUBLE_TAP_MS && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 30) {
          lastTap.t = 0;
          const v = view.current;
          glide(v.s > 1.05 ? toFit() : zoomAt(v, p.x, p.y, Math.min(2.5, geo.current.max)));
        } else lastTap = { t: e.timeStamp, x: p.x, y: p.y };
        return;
      }
      if (view.current.s <= 1.02) {
        const dx = p.x - o.x0;
        const dy = p.y - o.y0;
        const back = toFit();
        if (o.lock === "x" && (Math.abs(dx) > 60 || Math.abs(o.vx) > 0.5)) swipe.current(dx < 0 ? "next" : "prev");
        else if (o.lock === "y" && (dy > 90 || o.vy > 0.6)) swipe.current("down");
        glide(back);
      } else if (!calm()) coast(o.vx, o.vy);
    };

    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const s = clamp(view.current.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), 1, geo.current.max);
      set(zoomAt(view.current, e.clientX - r.left, e.clientY - r.top, s));
    };
    const noPage = (e: Event) => e.preventDefault(); // Safari: the pinch belongs to the drawing, not the page

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("gesturestart", noPage);
    return () => {
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("gesturestart", noPage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- handlers read refs; they are set up once per mount
  }, []);

  return (
    <div ref={box} className="absolute inset-0 touch-none overflow-hidden select-none">
      <div ref={paper} className="absolute top-0 left-0 origin-top-left will-change-transform">{children}</div>
    </div>
  );
}
