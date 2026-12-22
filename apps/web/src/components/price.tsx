import { MessageCircle } from "lucide-react";
import { formatINR } from "@/lib/money";
import { s } from "@/lib/strings";

/** The list price as every page shows it: amount, MRP, and always the note that it may vary. `each`: the unit price, when the amount is for several. */
export function PriceTag({ mrp, each, className = "" }: { mrp: number; each?: number; className?: string }) {
  return (
    <span className={`block leading-tight ${className}`}>
      <span className="font-bold whitespace-nowrap">{formatINR(mrp)} <span className="text-xs font-normal text-dim">{s.buy.mrp}</span></span>
      {each !== undefined && <span className="block text-xs text-dim">{s.buy.each(formatINR(each))}</span>}
      <span className="block text-xs text-dim">{s.buy.vary}</span>
    </span>
  );
}

/** Stands where the price would be on a part the price list does not cover. */
export function AskPrice({ href, name, className = "" }: { href: string; name: string; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${s.buy.askPrice}: ${name}`} className={`ask link inline-flex min-h-12 items-center gap-1.5 text-sm leading-tight font-semibold text-ink ${className}`}>
      <MessageCircle aria-hidden="true" className="size-4 shrink-0" />{s.buy.askPriceShort}
    </a>
  );
}
