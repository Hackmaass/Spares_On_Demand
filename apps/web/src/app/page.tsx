import Link from "next/link";
import { PartList } from "@/components/part-row";
import { PixelIcon } from "@/components/pixel-icon";
import { Hero } from "@/features/home/hero";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, GT650 } from "@/server/bike";
import { CATEGORIES, figureById, partByNumber, partsInCategory, SERVICE_BASKET } from "@/server/catalog";

export default async function Home() {
  const bike = await savedBike();
  const figure = figureById("clutch")!;
  const bikeBase = `/bike/${GT650.id}`;
  return (
    <>
      <Hero colourId={bike?.colourId} />

      <section className="shell pt-12">
        <h2 className="h2 mb-5">{s.home.categories}</h2>
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link href={`/c/${c.id}`} className="frame flex min-h-20 items-center gap-3 px-1.5">
                <PixelIcon name={c.id} size={36} className="shrink-0 text-cyan" />
                <span className="min-w-0">
                  <span className="block leading-tight font-semibold">{c.name}</span>
                  <span className="text-sm text-dim">{s.home.partsCount(partsInCategory(c.id).length)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* the mechanism itself: real rows from one figure of the book */}
      <section className="shell grid gap-8 pt-16 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="h2">{s.home.proofTitle}</h2>
          <p className="mt-3 max-w-prose text-dim">{s.home.proofBody}</p>
          <Link href={`${bikeBase}/diagrams/${figure.id}`} className="btn btn-ghost mt-5 whitespace-normal">
            <PixelIcon name="drawing" size={18} />
            {s.home.proofOpen(figure.title.toLowerCase())}
          </Link>
        </div>
        <ol className="frame row-list px-2">
          {figure.items.slice(0, 5).map((item) => (
            <li key={item.key}>
              <Link href={`${bikeBase}/diagrams/${figure.id}?h=${item.key}`} className="flex min-h-14 items-center gap-3 py-2 hover:text-cyan">
                <span className="pixel grid size-9 shrink-0 place-items-center bg-gold text-2xl text-night">{item.key}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{(item.partNo && partByNumber(item.partNo)?.name) || item.desc}</span>
                  <span className="partno text-sm text-dim">{item.partNo}</span>
                </span>
                <span className="shrink-0 text-sm text-dim">× {item.qty}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell pt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="h2">{s.home.basketTitle}</h2>
            <p className="mt-2 text-dim">{s.home.basketBody}</p>
          </div>
          <Link href={`${bikeBase}/service-kit`} className="btn btn-ghost">{s.home.basketOpen}</Link>
        </div>
        <div className="mt-3">
          <PartList parts={SERVICE_BASKET.slice(0, 4)} bike={bikeContext(bike)} />
        </div>
      </section>

      <section className="shell grid gap-8 pt-16 md:grid-cols-3">
        {s.home.facts.map(([title, body]) => (
          <div key={title}>
            <h2 className="pixel text-2xl text-gold">{title}</h2>
            <p className="mt-2 max-w-prose text-dim">{body}</p>
          </div>
        ))}
      </section>
    </>
  );
}
