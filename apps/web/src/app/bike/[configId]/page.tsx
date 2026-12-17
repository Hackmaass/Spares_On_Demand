import { BookOpen, CircleCheck, Wrench } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { removeBike, saveBike } from "@/app/actions";
import { CategoryGrid } from "@/components/category-grid";
import { Crumbs } from "@/components/crumbs";
import { PaintForm } from "@/features/bike/paint-form";
import { Filter } from "@/features/catalogue/filter";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeLabel, configById, MODELS } from "@/server/bike";
import { CATEGORIES, categoryOfSection, figuresFor, paintsFor, serviceBasket } from "@/server/catalog";

type Props = { params: Promise<{ configId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const config = configById((await params).configId);
  if (!config) return { title: s.notFound.title };
  const figures = figuresFor(config.id);
  const numbers = new Set(figures.flatMap((f) => f.items.flatMap((i) => (i.partNo ? [i.partNo] : []))));
  return { title: s.bike.title(bikeLabel(config)), description: s.seo.bike(bikeLabel(config), numbers.size.toLocaleString("en-IN"), figures.length) };
}

export default async function BikePage({ params }: Props) {
  const config = configById((await params).configId);
  if (!config) notFound();
  const saved = await savedBike();
  const mine = saved?.configId === config.id;
  const figures = figuresFor(config.id);
  const base = `/bike/${config.id}`;
  const siblings = MODELS.find((m) => m.id === config.modelId)!.configs;
  const numbers = new Set(figures.flatMap((f) => f.items.flatMap((i) => (i.partNo ? [i.partNo] : []))));
  const spec = [
    [s.bike.spec.model, config.model],
    [s.bike.spec.variant, config.variant],
    [s.bike.spec.emission, config.emission === config.variant ? undefined : config.emission],
    [s.bike.spec.abs, config.abs],
    [s.bike.spec.sections, String(figures.length)],
    [s.bike.spec.parts, numbers.size.toLocaleString("en-IN")],
  ].filter((row): row is [string, string] => !!row[1]);
  const categories = CATEGORIES.filter((c) => figures.some((f) => categoryOfSection(f.title) === c.id));

  return (
    <div className="shell">
      <Crumbs items={[{ label: bikeLabel(config) }]} />
      <section className="card p-4 md:p-6">
        <h1 className="h1">{s.bike.title(bikeLabel(config))}</h1>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-card border border-line bg-line [&>*:last-child:nth-child(odd)]:col-span-2">
            {spec.map(([term, value]) => (
              <div key={term} className="bg-surface p-3">
                <dt className="text-xs text-dim">{term}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-4">
            {siblings.length > 1 && (
              <nav aria-label={s.bike.variantSwitch}>
                <p className="mb-1 text-sm font-semibold">{s.bike.variantSwitch}</p>
                <ul className="flex flex-wrap gap-2">
                  {siblings.map((c) => (
                    <li key={c.id}>
                      <Link href={`/bike/${c.id}`} aria-current={c.id === config.id ? "page" : undefined} className="btn btn-quiet aria-[current=page]:border-accent aria-[current=page]:bg-accent-tint">{c.variant}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {paintsFor(config.id).length > 0 && (
              <div>
                <PaintForm id="bike-paint" configId={config.id} paints={paintsFor(config.id)} selected={mine ? saved.colourId : undefined} />
                <p className="mt-1 text-sm text-dim">{s.bike.paintNote}</p>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              {mine ? (
                <>
                  <p className="fit bg-accent-tint text-accent-strong"><CircleCheck aria-hidden="true" className="size-4" />{s.bike.saved}</p>
                  <form action={removeBike}><button className="btn btn-quiet">{s.bike.remove}</button></form>
                </>
              ) : (
                <form action={saveBike}>
                  <input type="hidden" name="configId" value={config.id} />
                  <button className="btn btn-primary">{s.bike.save}</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Link href={`${base}/diagrams`} className="card flex min-h-16 items-center gap-3 px-4 font-semibold">
          <BookOpen aria-hidden="true" className="size-6 text-accent" strokeWidth={1.5} />{s.diagrams.title}
        </Link>
        {serviceBasket(config.id).length > 0 && (
          <Link href={`${base}/service-kit`} className="card flex min-h-16 items-center gap-3 px-4 font-semibold">
            <Wrench aria-hidden="true" className="size-6 text-accent" strokeWidth={1.5} />{s.kit.title}
          </Link>
        )}
      </div>

      <section className="pt-8">
        <h2 className="h2 mb-3">{s.bike.catalogue}</h2>
        <Filter id="category-filter" label={s.bike.filter} empty={s.bike.noMatch}>
          {/* a category tile saves nothing: it opens this bike's sections, that category unfolded */}
          <CategoryGrid items={categories.map((c) => ({ id: c.id, name: c.name, href: `${base}/diagrams?c=${c.id}` }))} />
        </Filter>
      </section>
    </div>
  );
}
