import { ChevronDown, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { CategoryIcon } from "@/components/icons";
import { Filter } from "@/features/catalogue/filter";
import { s } from "@/lib/strings";
import { bikeLabel, configById } from "@/server/bike";
import { CATEGORIES, categoryOfSection, figuresFor, sectionLabel } from "@/server/catalog";

export async function generateMetadata({ params }: { params: Promise<{ configId: string }> }): Promise<Metadata> {
  const config = configById((await params).configId);
  if (!config) return { title: s.notFound.title };
  const label = bikeLabel(config);
  return { title: `${s.diagrams.title}: ${label}`, description: s.seo.diagrams(label, figuresFor(config.id).length) };
}

export default async function Diagrams({ params, searchParams }: { params: Promise<{ configId: string }>; searchParams: Promise<{ c?: string }> }) {
  const config = configById((await params).configId);
  const { c: opened } = await searchParams;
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
              // folded: twelve headings first, the one you came for open (?c=), the filter opens what it finds
              <details key={c.id} id={c.id} data-group data-open={opened === c.id ? "1" : undefined} open={opened === c.id} className="group card mb-3 break-inside-avoid px-3">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 font-semibold [&::-webkit-details-marker]:hidden">
                  <CategoryIcon id={c.id} className="size-5 text-accent" />
                  {c.name}
                  <span className="ml-auto flex shrink-0 items-center gap-1 text-sm font-normal whitespace-nowrap text-dim">{s.diagrams.sections(sections.length)}<ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" /></span>
                </summary>
                <ul className="row-list border-t border-line">
                  {sections.map((f) => (
                    <li key={f.id} data-name={sectionLabel(config.id, f.id).toLowerCase()}>
                      <Link href={`/bike/${config.id}/diagrams/${f.id}`} className="flex min-h-12 items-center justify-between gap-3 py-1 text-sm hover:text-accent">
                        <span className="min-w-0 break-words">{sectionLabel(config.id, f.id)}</span>
                        <span className="flex shrink-0 items-center gap-1 text-dim">{s.diagrams.rows(f.items.length)}<ChevronRight aria-hidden="true" className="size-4" /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </Filter>
    </div>
  );
}
