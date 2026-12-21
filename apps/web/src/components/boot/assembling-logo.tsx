import type { CSSProperties } from "react";
import { MARK, WORD } from "./logo-paths";

// the logo's own units (viewBox 0 0 2961 1563). Corner brackets frame the finished lockup
const BRACKETS = "M-60,80V-60H80M2881,-60H3021V80M3021,1483V1623H2881M80,1623H-60V1483";

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/**
 * The logo assembling itself: each of the six parts starts apart, draws its outline, slides into place, then fills.
 * `boot` is the intro (white on black, with leader tags, wordmark and brackets); `loader` is the mark alone in brand colours.
 * Pure SVG + CSS (globals.css, "brand intro"); decoration only, so it is hidden from assistive tech.
 */
export function AssemblingLogo({ variant }: { variant: "boot" | "loader" }) {
  const boot = variant === "boot";
  return (
    <svg className={`asm asm-${variant}`} viewBox={boot ? "-200 -220 3361 2103" : "-520 -340 4000 1900"} aria-hidden="true" focusable="false">
      {boot && (
        <defs>
          <linearGradient id="asm-metal" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="2961" y2="1326">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#c4c4c4" />
          </linearGradient>
        </defs>
      )}
      {boot && MARK.map((p, i) => (
        <g key={i} className="asm-tag" style={vars({ "--i": i })}>
          <line x1={p.cx + p.x} y1={p.cy + p.y} x2={p.tx} y2={p.ty} />
          <circle className="asm-dot" cx={p.cx + p.x} cy={p.cy + p.y} r="16" />
          <circle className="asm-ring" cx={p.tx} cy={p.ty} r="46" />
        </g>
      ))}
      {MARK.map((p, i) => (
        <path key={i} className={`asm-part asm-${p.tone}`} d={p.d} pathLength={1} style={vars({ "--x": `${p.x}px`, "--y": `${p.y}px`, "--i": i })} />
      ))}
      {boot && (
        <>
          <g className="asm-word" transform="translate(178 1185)">{WORD.map((d, i) => <path key={i} d={d} />)}</g>
          <path className="asm-brackets" d={BRACKETS} />
        </>
      )}
    </svg>
  );
}
