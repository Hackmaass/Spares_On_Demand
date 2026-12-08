import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { s } from "@/lib/strings";

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label={s.breadcrumb} className="text-sm text-dim">
      <ol className="flex items-center gap-x-1 overflow-x-auto whitespace-nowrap">
        {[{ label: s.home, href: "/" }, ...items].map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex shrink-0 items-center gap-1">
            {i > 0 && <ChevronRight aria-hidden="true" className="size-4 shrink-0" />}
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-12 items-center hover:text-accent">{item.label}</Link>
            ) : (
              <span aria-current="page" className="max-w-64 truncate py-3 text-ink">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
