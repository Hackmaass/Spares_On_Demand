import Image from "next/image";
import { s } from "@/lib/strings";

// Traced from the owner's logo plate (see docs/decisions/004). Aspect ratios: mark 2961x1326, wordmark 2594x378, full 2961x1563.
const SRC = { mark: "/brand/sod-mark.svg", word: "/brand/sod-wordmark.svg", full: "/brand/sod-logo.svg" } as const;
const SIZE = { mark: [2961, 1326], word: [2594, 378], full: [2961, 1563] } as const;

/** One part of the logo. Give a height in className (e.g. `h-8`); width follows. Only one of a lockup's parts carries the name. */
export function LogoPart({ part, className = "", named = false }: { part: keyof typeof SRC; className?: string; named?: boolean }) {
  const [w, h] = SIZE[part];
  // the full logo sits in the menu and the footer: not worth the first screen's bandwidth
  return <Image src={SRC[part]} width={w} height={h} alt={named ? s.brand : ""} loading="eager" fetchPriority={part === "full" ? "low" : undefined} unoptimized className={`w-auto ${className}`} />;
}
