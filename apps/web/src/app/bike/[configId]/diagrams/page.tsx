import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { CategoryIcon } from "@/components/icons";
import { Filter } from "@/features/catalogue/filter";
import { s } from "@/lib/strings";
import { bikeLabel, configById } from "@/server/bike";
import { CATEGORIES, categoryOfSection, figuresFor, sectionLabel } from "@/server/catalog";

export const metadata: Metadata = { title: s.diagrams.title };

export default async function Diagrams({ params }: { params: Promise<{ configId: string }> }) {
  const config = configById((await params).configId);
  if (!config) notFound();
  const figures = figuresFor(config.id);
  return (
    <div className="shell">
      <Crumbs items={[{ label: bikeLabel(config), href: `/bike/${config.id}` }, { label: s.diagrams.title }]} />
      <h1 className="h1">{s.diagrams.title}: {bikeLabel(config)}</h1>
      <p className="mt-1 mb-3 text-dim">{s.diagrams.body}</p>
      <Filter id="section-filter" label={s.diagrams.filter} empty={s.diagrams.noMatch}>
        <div className="gap-3 md:columns-2 lg:columns-3">
          {CATEGORIES.map((c) => {
            const sections = figures.filter((f) => categoryOfSection(f.title) === c.id);
            if (!sections.length) return null;
            return (
              <section key={c.id} id={c.id} data-group className="card mb-3 break-inside-avoid px-3">
                <h2 className="flex min-h-12 items-center gap-2 border-b border-line font-semibold">
                  <CategoryIcon id={c.id} className="size-5 text-accent" />
                  {c.name}
                </h2>
                <ul className="row-list">
                  {sections.map((f) => (
                    <li key={f.id} data-name={sectionLabel(config.id, f.id).toLowerCase()}>
                      <Link href={`/bike/${config.id}/diagrams/${f.id}`} className="flex min-h-12 items-center justify-between gap-3 py-1 text-sm hover:text-accent">
                        <span className="min-w-0 break-words">{sectionLabel(config.id, f.id)}</span>
                        <span className="flex shrink-0 items-center gap-1 text-dim">{s.diagrams.rows(f.items.length)}<ChevronRight aria-hidden="true" className="size-4" /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </Filter>
    </div>
  );
}
