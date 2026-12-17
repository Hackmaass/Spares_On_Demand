import Link from "next/link";
import type { CategoryId } from "@/server/catalog";
import { CategoryIcon } from "./icons";

/** Boodmo's category tiles: icon above the name. */
export function CategoryGrid({ items }: { items: { id: CategoryId; name: string; href: string; note?: string }[] }) {
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 lg:gap-3">
      {items.map((c) => (
        <li key={c.id} data-name={c.name.toLowerCase()} className="min-w-0">
          <Link href={c.href} className="card flex h-full min-h-28 flex-col items-center justify-start gap-2 p-2 text-center">
            <CategoryIcon id={c.id} className="mt-1 size-10 text-accent" />
            <span className="text-sm leading-tight font-semibold">{c.name}</span>
            {c.note && <span className="text-xs text-dim">{c.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
