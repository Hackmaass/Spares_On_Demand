import type { Metadata } from "next";
import Link from "next/link";
import { PixelIcon } from "@/components/pixel-icon";
import { s } from "@/lib/strings";
import { CATEGORIES, partsInCategory } from "@/server/catalog";

export const metadata: Metadata = { title: s.list.allCategories };

export default function Categories() {
  return (
    <div className="shell pt-6">
      <h1 className="h1 mb-5">{s.home.categories}</h1>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <Link href={`/c/${c.id}`} className="frame flex min-h-20 items-center gap-4 px-2">
              <PixelIcon name={c.id} size={40} className="shrink-0 text-cyan" />
              <span>
                <span className="block text-lg font-semibold">{c.name}</span>
                <span className="text-sm text-dim">{s.home.partsCount(partsInCategory(c.id).length)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
