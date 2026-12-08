// The hero scene, drawn pixel by pixel on a small canvas that CSS scales up. Original artwork:
// a generic cafe racer, deliberately without any maker's badge, lettering or tank logo.
import type { ColourId } from "@/server/bike";

export const PAINT: Record<ColourId | "none", { base: string; hi: string; lo: string; trim: string }> = {
  none: { base: "#c8261d", hi: "#ff6a5a", lo: "#7d130e", trim: "#ffc83d" },
  "black-magic": { base: "#23232b", hi: "#6b6c80", lo: "#0c0c10", trim: "#ff3d2e" },
  "dr-mayhem": { base: "#3d5248", hi: "#7fa190", lo: "#1f2c26", trim: "#f5f5f7" },
  "ice-queen": { base: "#e3e7ee", hi: "#ffffff", lo: "#9aa2b5", trim: "#35d0e0" },
  "mister-clean": { base: "#aab1c0", hi: "#ffffff", lo: "#5d6478", trim: "#2c2f55" },
  "ventura-blue": { base: "#1f63b8", hi: "#62a8f5", lo: "#0f3566", trim: "#f5f5f7" },
};

type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];

const px = (c: Ctx, x: number, y: number, colour: string, w = 1, h = 1) => {
  c.fillStyle = colour;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

function disc(c: Ctx, cx: number, cy: number, r: number, colour: string, inner = -1) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d <= r + 0.35 && d > inner) px(c, cx + x, cy + y, colour);
    }
}

function line(c: Ctx, [x0, y0]: Pt, [x1, y1]: Pt, colour: string, t = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) px(c, x0 + ((x1 - x0) * i) / steps - t / 2, y0 + ((y1 - y0) * i) / steps - t / 2, colour, t, t);
}

function poly(c: Ctx, points: Pt[], colour: string) {
  const ys = points.map((p) => p[1]);
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const xs: number[] = [];
    points.forEach(([x0, y0], i) => {
      const [x1, y1] = points[(i + 1) % points.length];
      const at = y + 0.5;
      if ((y0 <= at && y1 > at) || (y1 <= at && y0 > at)) xs.push(x0 + ((at - y0) / (y1 - y0)) * (x1 - x0));
    });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) px(c, xs[i], y, colour, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
  }
}

function wheel(c: Ctx, x: number, y: number, spin: number) {
  disc(c, x, y, 18, "#16161f", 13);
  disc(c, x, y, 18, "#4a4e74", 17);
  disc(c, x, y, 13, "#c9cbe0", 11.6);
  for (let i = 0; i < 8; i++) {
    const a = spin + (i * Math.PI) / 4;
    line(c, [x, y], [x + Math.round(Math.cos(a) * 12), y + Math.round(Math.sin(a) * 12)], i % 2 ? "#5d618a" : "#9296bd");
  }
  disc(c, x, y, 7, "#767ba3", 5.6);
  disc(c, x, y, 3, "#e8e9f5");
  disc(c, x, y, 1, "#33364f");
}

/** x is the middle of the wheelbase, ground is the road line the tyres sit on. */
export function drawBike(c: Ctx, x: number, ground: number, paintId: ColourId | "none", frame: number, flash: boolean) {
  const paint = PAINT[paintId];
  const bob = Math.floor(frame / 3) % 2;
  const P = (dx: number, dy: number): Pt => [x + dx, ground + dy - bob];
  const axle = ground - 18;
  const spin = frame * 0.55;

  wheel(c, x - 39, axle, spin);
  wheel(c, x + 39, axle, spin);

  // swingarm and frame
  line(c, P(-3, -22), [x - 39, axle], "#575b85", 3);
  line(c, P(24, -46), P(-3, -22), "#3d4064", 3);
  line(c, P(22, -48), P(-30, -40), "#3d4064", 3);
  line(c, P(-18, -40), P(-2, -18), "#3d4064", 3);

  // rear shock with gold spring
  line(c, [x - 36, axle - 2], P(-27, -39), "#c9cbe0", 2);
  for (let i = 0; i < 5; i++) line(c, P(-36 + i * 2, -23 - i * 3), P(-31 + i * 2, -24 - i * 3), "#ffc83d");

  // front fork, gaiters and mudguard
  line(c, [x + 39, axle], P(26, -50), "#e0e2f2", 3);
  line(c, P(31, -38), P(27, -47), "#14141c", 5);
  for (let a = 200; a <= 305; a += 4) {
    const r = (a * Math.PI) / 180;
    px(c, x + 39 + Math.cos(r) * 20, axle + Math.sin(r) * 20, "#c9cbe0", 2, 2);
  }

  // parallel twin: barrels with fins, round crankcase
  poly(c, [P(-4, -24), P(4, -38), P(19, -35), P(14, -20)], "#6a6e94");
  for (let i = 0; i < 6; i++) line(c, P(-2 + i, -26 - i * 2), P(16 + i, -23 - i * 2), i % 2 ? "#b9bcd8" : "#30334f");
  disc(c, x + 3, ground - 19 - bob, 10, "#8f93b8");
  disc(c, x + 3, ground - 19 - bob, 6, "#cfd1e6");
  disc(c, x + 3, ground - 19 - bob, 3, "#8f93b8");
  px(c, x + 1, ground - 23 - bob, "#ffffff", 2, 1);

  // exhaust: header sweeping down into an upswept silencer
  line(c, P(18, -31), P(19, -17), "#b6b9d4", 3);
  line(c, P(19, -17), P(10, -10), "#b6b9d4", 3);
  line(c, P(10, -10), P(-20, -10), "#b6b9d4", 3);
  line(c, P(-20, -11), P(-56, -17), "#d8dae9", 4);
  line(c, P(-22, -12), P(-56, -18), "#ffffff", 1);
  line(c, P(-57, -17), P(-59, -17), "#14141c", 4);

  // tank
  const tank: Pt[] = [P(-11, -41), P(-6, -51), P(5, -56), P(19, -55), P(26, -49), P(24, -43), P(10, -40), P(0, -38)];
  poly(c, tank, flash ? "#ffffff" : paint.base);
  poly(c, [P(-3, -41), P(2, -48), P(11, -48), P(7, -41)], flash ? "#ffffff" : paint.lo);
  line(c, P(-4, -52), P(7, -55), paint.hi, 1);
  line(c, P(8, -55), P(20, -54), paint.hi, 2);
  line(c, P(-7, -49), P(23, -48), paint.trim, 1);
  px(c, x + 6, ground - 58 - bob, "#c9cbe0", 4, 2);

  // seat and solo cowl
  poly(c, [P(-34, -45), P(-13, -47), P(-8, -43), P(-11, -38), P(-31, -37)], "#3a2f3f");
  line(c, P(-33, -45), P(-13, -47), "#b08a9c", 1);
  line(c, P(-31, -38), P(-11, -39), "#c9cbe0", 1);
  poly(c, [P(-45, -42), P(-40, -52), P(-32, -52), P(-28, -44), P(-31, -39), P(-42, -39)], flash ? "#ffffff" : paint.base);
  line(c, P(-39, -51), P(-33, -51), paint.hi, 2);
  line(c, P(-43, -43), P(-29, -43), paint.trim, 1);
  px(c, x - 47, ground - 43 - bob, "#ff3d2e", 3, 4);

  // headlamp, clip-on bar and bar-end mirror
  disc(c, x + 33, ground - 47 - bob, 7, "#c9cbe0");
  disc(c, x + 34, ground - 47 - bob, 5, "#fff3c4");
  px(c, x + 35, ground - 50 - bob, "#ffffff", 2, 2);
  line(c, P(26, -52), P(18, -53), "#14141c", 3);
  line(c, P(18, -53), P(12, -51), "#c9cbe0", 2);
  disc(c, x + 10, ground - 55 - bob, 2, "#c9cbe0");
}

let layers: HTMLCanvasElement[] | undefined;

/** Draws onto a spare canvas first, so the bike gets a 1px dark edge that keeps it clear of the city. */
function outlined(c: Ctx, w: number, h: number, draw: (art: Ctx) => void) {
  layers ??= [document.createElement("canvas"), document.createElement("canvas")];
  const [art, edge] = layers.map((el) => {
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    const ctx = el.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    return ctx;
  });
  draw(art);
  edge.drawImage(art.canvas, 0, 0);
  edge.globalCompositeOperation = "source-in";
  px(edge, 0, 0, "#05050a", w, h);
  edge.globalCompositeOperation = "source-over";
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.drawImage(edge.canvas, dx, dy);
  c.drawImage(art.canvas, 0, 0);
}

const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

export function drawScene(c: Ctx, w: number, h: number, opts: { frame: number; paint: ColourId | "none"; flash: boolean; bikeX: number }) {
  const { frame, paint, flash, bikeX } = opts;
  const road = h - 18;
  const narrow = w < 240;

  // sky in flat bands with a dithered seam between each
  const bands = ["#07070f", "#0b0a1d", "#120f2f", "#1c1342", "#2c1750", "#451a55"];
  const bandH = Math.ceil(road / bands.length);
  bands.forEach((colour, i) => {
    px(c, 0, i * bandH, colour, w, bandH);
    if (i) for (let x = 0; x < w; x += 2) px(c, x + (i % 2), i * bandH - 1, colour);
  });
  for (let i = 0; i < w / 4; i++) {
    const twinkle = (frame + i * 7) % 40 < 4;
    px(c, noise(i) * w, noise(i + 99) * road * 0.6, twinkle ? "#ffffff" : "#7d80ad");
  }
  const moonX = Math.round(w * (narrow ? 0.11 : 0.56));
  const moonY = narrow ? 14 : Math.round(h * 0.22);
  disc(c, moonX, moonY, 7, "#ffe9a8");
  disc(c, moonX - 3, moonY - 2, 6, "#0b0a1d");

  // far hills, then the city, scrolling at different speeds
  for (let x = 0; x < w; x++) {
    const sx = x + Math.floor(frame * 0.3);
    const top = road - 20 - Math.round(9 * Math.sin(sx / 29) + 5 * Math.sin(sx / 11));
    px(c, x, top, "#21123f", 1, road - top);
  }
  const scroll = frame;
  for (let i = Math.floor(scroll / 14); i < (scroll + w) / 14 + 1; i++) {
    const bx = i * 14 - scroll;
    const bh = 6 + Math.floor(noise(i) * 18);
    px(c, bx, road - bh, "#0d0b1f", 12, bh);
    for (let wy = road - bh + 2; wy < road - 2; wy += 4)
      for (let wx = 2; wx < 10; wx += 4)
        if (noise(i * 31 + wy * 7 + wx) > 0.62) px(c, bx + wx, wy, noise(i + wx) > 0.5 ? "#ffc83d" : "#35d0e0", 2, 1);
  }

  // road, kerb and lane dashes
  px(c, 0, road, "#12121e", w, h - road);
  px(c, 0, road, "#3c3f66", w, 1);
  const kerb = (frame * 5) % 16;
  for (let x = -kerb; x < w; x += 16) {
    px(c, x, road + 5, "#ff3d2e", 8, 2);
    px(c, x + 8, road + 5, "#f5f5f7", 8, 2);
  }
  const dash = (frame * 7) % 36;
  for (let x = -dash; x < w; x += 36) px(c, x, h - 6, "#ffc83d", 18, 2);

  const ground = road; // tyres sit on the road line, above the kerb

  // headlamp beam on the road ahead
  c.globalAlpha = 0.14;
  poly(c, [[bikeX + 40, ground - 48], [bikeX + 130, ground - 24], [bikeX + 130, ground + 3], [bikeX + 52, ground + 3]], "#ffe9a8");
  c.globalAlpha = 1;

  // speed streaks behind
  for (let i = 0; i < 7; i++) {
    const len = 8 + Math.floor(noise(i) * 18);
    const offset = (frame * (5 + (i % 3) * 2) + i * 29) % 70;
    px(c, bikeX - 62 - offset - len, ground - 8 - i * 7, i % 2 ? "#35d0e0" : "#7d80ad", len, 1);
  }
  // tail-light trail
  for (let i = 1; i < 7; i++) px(c, bikeX - 47 - i * 4, ground - 42, i < 3 ? "#ff3d2e" : "#8e231b", 3, 2);

  // dithered contact shadow
  for (let i = -56; i < 56; i++) for (let j = 1; j <= 2; j++) if ((i + j) % 2 === 0) px(c, bikeX + i, ground + j, "#05050a");
  outlined(c, w, h, (art) => drawBike(art, bikeX, ground, paint, frame, flash));
}
