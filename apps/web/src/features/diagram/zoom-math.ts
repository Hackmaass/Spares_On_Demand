// The arithmetic behind pinch, double-tap and pan on a drawing. Pure, so it is tested without a phone.
export type View = { s: number; x: number; y: number }; // scale and where the drawing's top-left sits, in px
export type Fit = { w: number; h: number }; // the drawing's size at scale 1 (whole drawing inside the box)
export type Box = { vw: number; vh: number };

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Largest size that shows the whole drawing inside the box. */
export function fitSize(dw: number, dh: number, box: Box): Fit {
  const k = Math.min(box.vw / dw, box.vh / dh);
  return { w: dw * k, h: dh * k };
}

/** Past 1.5x the picture's own pixels it only gets blurrier, so stop there (never below 2.5x, never above 8x). */
export const maxZoom = (naturalW: number, fitW: number, dpr: number) => clamp((1.5 * naturalW) / (fitW * dpr), 2.5, 8);

// smaller than the room: centred; bigger: it may not leave a gap at either edge
const axis = (pos: number, size: number, room: number) => (size <= room ? (room - size) / 2 : clamp(pos, room - size, 0));

export function clampView(v: View, fit: Fit, box: Box, max: number): View {
  const s = clamp(v.s, 1, max);
  return { s, x: axis(v.x, fit.w * s, box.vw), y: axis(v.y, fit.h * s, box.vh) };
}

/** Change scale while the drawing point under (px, py) stays under it. */
export function zoomAt(v: View, px: number, py: number, s: number): View {
  const k = s / v.s;
  return { s, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
}

/** Put the point (nx, ny), each 0 to 1 across the drawing, in the middle of the box less `inset` px at the bottom. */
export const focusView = (fit: Fit, box: Box, nx: number, ny: number, s: number, inset = 0): View => ({
  s,
  x: box.vw / 2 - nx * fit.w * s,
  y: (box.vh - inset) / 2 - ny * fit.h * s,
});
