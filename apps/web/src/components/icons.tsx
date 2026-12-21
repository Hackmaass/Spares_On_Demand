import type { CategoryId } from "@/server/catalog/categories";

/**
 * Our own line icons, drawn on one 32 px grid with square ends and mitred corners, like the parts books' drawings.
 * (Lucide stays for plain interface glyphs: search, cart, menu, arrows.) Decision 010.
 */
const GLYPH: Record<CategoryId | "bike", React.ReactNode> = {
  "engine": <><path d="M4 28 V21 L10 18 H22 L28 21 V28 Z" /><circle cx="16" cy="23.5" r="2.5" /><path d="M12.5 18 V7 H19.5 V18" /><path d="M10 3.5 H22 V7 H10 Z" /><path d="M10 11 H22 M10 14.5 H22" /><path d="M22 5.2 H27" /></>,
  "clutch-gearbox": <><path d="M19.2 10.6 L21.4 11.0 L21.4 13.0 L19.2 13.4 L18.1 16.1 L19.4 17.9 L17.9 19.4 L16.1 18.1 L13.4 19.2 L13.0 21.4 L11.0 21.4 L10.6 19.2 L7.9 18.1 L6.1 19.4 L4.6 17.9 L5.9 16.1 L4.8 13.4 L2.6 13.0 L2.6 11.0 L4.8 10.6 L5.9 7.9 L4.6 6.1 L6.1 4.6 L7.9 5.9 L10.6 4.8 L11.0 2.6 L13.0 2.6 L13.4 4.8 L16.1 5.9 L17.9 4.6 L19.4 6.1 L18.1 7.9 Z" /><circle cx="12" cy="12" r="2.6" /><path d="M28.3 21.9 L30.0 22.2 L30.0 23.8 L28.3 24.1 L27.3 26.1 L28.2 27.6 L26.9 28.6 L25.6 27.4 L23.5 27.9 L22.8 29.6 L21.2 29.2 L21.4 27.4 L19.7 26.1 L18.0 26.6 L17.2 25.1 L18.7 24.1 L18.7 21.9 L17.2 20.9 L18.0 19.4 L19.7 19.9 L21.4 18.6 L21.2 16.8 L22.8 16.4 L23.5 18.1 L25.6 18.6 L26.9 17.4 L28.2 18.4 L27.3 19.9 Z" /><circle cx="23.5" cy="23" r="1.8" /></>,
  "brakes": <><circle cx="14" cy="16" r="11" /><circle cx="14" cy="16" r="3" /><circle cx="14" cy="9.5" r="0.9" /><circle cx="20.5" cy="16" r="0.9" /><circle cx="14" cy="22.5" r="0.9" /><circle cx="7.5" cy="16" r="0.9" /><path d="M22 8 H28 V24 H22" /><path d="M24.5 12 H28 M24.5 20 H28" /></>,
  "electrical": <><path d="M12 8 C6 8 3 11.5 3 16 C3 20.5 6 24 12 24 C13 24 14 22 14 16 C14 10 13 8 12 8 Z" /><circle cx="9" cy="16" r="2.4" /><path d="M14 16 H17" /><path d="M19 9 L28 5 M19 16 H29 M19 23 L28 27" /></>,
  "fuel-air": <><path d="M8 9 H24 V23 H8 Z" /><path d="M3 9 V23 M29 9 V23" /><path d="M3 16 H8 M24 16 H29" /><path d="M12 22 L20 10" /><circle cx="16" cy="16" r="1.4" /></>,
  "tank": <><path d="M3 21 C3 14 9 10 16 10 H23 C27 10 29.5 12 28 15 L24 22 H6 C4 22 3 22 3 21 Z" /><path d="M13 10 V6 H19 V10" /><path d="M9 14 H20" /></>,
  "exhaust": <><path d="M3 14 H9 V11 H26 L29 13 V19 L26 21 H9 V18 H3 Z" /><path d="M15 11 V21 M21 11 V21" /></>,
  "wheels": <><circle cx="16" cy="16" r="13" /><circle cx="16" cy="16" r="9.5" /><circle cx="16" cy="16" r="2.6" /><path d="M18.4 17.0 L24.8 19.6" /><path d="M17.0 18.4 L19.6 24.8" /><path d="M15.0 18.4 L12.4 24.8" /><path d="M13.6 17.0 L7.2 19.6" /><path d="M13.6 15.0 L7.2 12.4" /><path d="M15.0 13.6 L12.4 7.2" /><path d="M17.0 13.6 L19.6 7.2" /><path d="M18.4 15.0 L24.8 12.4" /></>,
  "suspension": <><circle cx="16" cy="4.5" r="2.5" /><circle cx="16" cy="27.5" r="2.5" /><path d="M16 7 V9 L9 10.5 L23 13 L9 15.5 L23 18 L9 20.5 L23 23 L16 24.5 V25" /></>,
  "controls": <><path d="M3 9 H21 V19 H3 Z" /><path d="M8 9 V19 M12 9 V19 M16 9 V19" /><path d="M21 14 H29" /><path d="M12 19 V22 C12 26.5 19 27 27 24" /></>,
  "body": <><path d="M3 18 C3 14 6 13 11 13 H17 C20 13 21 11 24 10 C27 9 29 11 29 14 V17 L27 19 H6 Z" /><path d="M9 19 V26 M24 19 V26 M6 26 H27" /></>,
  "accessories": <><g transform="rotate(-45 16.75 16)"><path d="M3 14 H17.82 A6.5 6.5 0 0 1 30 13.5 H25 V18.5 H30 A6.5 6.5 0 0 1 17.82 18 H3 Z" /></g></>,
  "performance-accessories": <><path d="M4 25 A12 12 0 0 1 28 25 Z" /><path d="M16 25 L23 15" /><path d="M16 13 V16 M8 17 L10 19 M24 17 L22 19" /></>,
  "bike": <><circle cx="6.5" cy="22" r="4.5" /><circle cx="25.5" cy="22" r="4.5" /><path d="M6.5 22 L11 14 H18 L25.5 22" /><path d="M11 14 L14 22 H18" /><path d="M4 12 H12 L17 11 H22 L24.5 14 L26 9 H29" /><path d="M22 11 L25.5 22" /></>,
};

export function CategoryIcon({ id, className }: { id: CategoryId | undefined; className?: string }) {
  return <Glyph name={(id && id in GLYPH ? id : "bike") as keyof typeof GLYPH} className={className} />;
}

/** The bike glyph is the garage's: the header strip, My Garage and the bike prompts. */
export const BikeIcon = ({ className }: { className?: string }) => <Glyph name="bike" className={className} />;

function Glyph({ name, className }: { name: keyof typeof GLYPH; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="miter" strokeLinecap="square">
      {GLYPH[name]}
    </svg>
  );
}
