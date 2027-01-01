import { ChevronRight } from "lucide-react";
import Link from "@/components/link";
import { jsonLd, SITE_URL } from "@/lib/seo";
import { s } from "@/lib/strings";

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  const trail = [{ label: s.home, href: "/" }, ...items];
  // phones keep one line: the page heading below names the current page, and a deep trail shows only the way back up
  const parent = trail.findLastIndex((item) => item.href);
  const deep = trail.filter((item) => item.href).length > 2;
  // the same trail for search results; the current page needs no address of its own
  const structured = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.label, ...(item.href && { item: `${SITE_URL}${item.href}` }) })),
  };
  return (
    <nav aria-label={s.breadcrumb} className="text-sm text-dim">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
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
