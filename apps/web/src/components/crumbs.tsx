import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { s } from "@/lib/strings";

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  const trail = [{ label: s.home, href: "/" }, ...items];
  // phones keep one line: the page heading below names the current page, and a deep trail shows only the way back up
  const parent = trail.findLastIndex((item) => item.href);
  const deep = trail.filter((item) => item.href).length > 2;
  return (
    <nav aria-label={s.breadcrumb} className="text-sm text-dim">
      <ol className="flex flex-wrap items-center gap-x-1">
        {trail.map((item, i) => (
          <li key={`${item.label}-${i}`} className={`flex min-w-0 items-center gap-1 ${!item.href || (deep && i !== parent) ? "max-sm:hidden" : ""}`}>
            {i > 0 && <ChevronRight aria-hidden="true" className={`size-4 shrink-0 ${deep && i === parent ? "max-sm:rotate-180" : ""}`} />}
            {item.href ? (
              <Link href={item.href} className="-mx-1.5 inline-flex min-h-12 min-w-12 items-center px-1.5 hover:text-accent">{item.label}</Link>
            ) : (
              <span aria-current="page" className="py-3 text-ink">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
