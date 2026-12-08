import { CircleCheck, Hash, ListChecks } from "lucide-react";
import Link from "next/link";
import { CategoryGrid } from "@/components/category-grid";
import { BikePicker } from "@/features/bike/picker";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { MODELS, pickerModels } from "@/server/bike";
import { CATEGORIES } from "@/server/catalog";

const FACT_ICONS = [CircleCheck, Hash, ListChecks];

export default async function Home() {
  const saved = await savedBike();
  return (
    <div className="shell pt-4 md:pt-6">
      <section className="card grid gap-4 p-4 md:p-6 lg:grid-cols-[1fr_24rem] lg:items-center lg:gap-10">
        <div>
          <h1 className="h1">{s.homePage.title}</h1>
          <p className="mt-2 text-dim">{s.picker.body}</p>
        </div>
        <BikePicker models={pickerModels()} idPrefix="home" initial={saved ?? undefined} />
      </section>

      <section className="pt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="h2">{s.homePage.categories}</h2>
          <Link href="/categories" className="link inline-flex min-h-12 items-center text-sm font-semibold">{s.homePage.viewAll}</Link>
        </div>
        <CategoryGrid items={CATEGORIES.map((c) => ({ id: c.id, name: c.name, href: `/c/${c.id}` }))} />
      </section>

      <section className="pt-8">
        <h2 className="h2 mb-3">{s.homePage.models}</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-3">
          {MODELS.map((m) => (
            <li key={m.id}>
              <Link href={`/bike/${m.configs[0].id}`} className="card flex min-h-20 flex-col justify-center p-3">
                <span className="font-semibold">{m.name}</span>
                <span className="text-sm text-dim">{s.homePage.variants(m.configs.length)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="pt-8">
        <h2 className="h2 mb-3">{s.homePage.why}</h2>
        <ul className="card row-list px-4 md:grid md:grid-cols-3 md:gap-6 md:py-2 md:[&>li]:border-0">
          {s.homePage.facts.map(([title, body], i) => {
            const Icon = FACT_ICONS[i];
            return (
              <li key={title} className="flex gap-3 py-4">
                <Icon aria-hidden="true" className="size-6 shrink-0 text-accent" strokeWidth={1.5} />
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm text-dim">{body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
