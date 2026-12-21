import Link from "next/link";
import { CategoryGrid } from "@/components/category-grid";
import { PartGrid } from "@/components/part-card";
import { BikeIcon } from "@/components/icons";
import { jsonLd, SITE_URL } from "@/lib/seo";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, describeBike, MAKES, MODELS } from "@/server/bike";
import { CATEGORIES, serviceBasket } from "@/server/catalog";

// tells Google the site is the business "Spares on Demand" and which profiles are the same business
const BRAND_LD = [
  { "@context": "https://schema.org", "@type": "Organization", name: s.brand, url: SITE_URL, logo: `${SITE_URL}/icon.png`, sameAs: [s.footer.instagramHref, s.footer.facebookHref] },
  { "@context": "https://schema.org", "@type": "WebSite", name: s.brand, url: SITE_URL },
];

export default async function Home() {
  const saved = await savedBike();
  const bike = describeBike(saved);
  const kit = bike ? serviceBasket(bike.configId).slice(0, 4) : [];
  return (
    <>
      {BRAND_LD.map((d) => <script key={d["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(d) }} />)}
      <section className="hero">
        <div className="shell">
          <h1 className="display max-w-3xl">{s.homePage.title}</h1>
          <p className="mt-4 max-w-md text-lg">{bike ? s.homePage.leadSaved : s.homePage.lead}</p>
        </div>
      </section>

      <div className="shell">
        <section className="pt-6 md:pt-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="h2">{s.homePage.categories}</h2>
            <Link href="/categories" className="link inline-flex min-h-12 shrink-0 items-center text-sm font-semibold whitespace-nowrap">{s.homePage.viewAll}</Link>
          </div>
          <CategoryGrid items={CATEGORIES.map((c) => ({ id: c.id, name: c.name, href: `/c/${c.id}` }))} />
        </section>

        <section className="pt-6">
          <button type="button" popoverTarget="bike-sheet" className="card flex min-h-12 w-full cursor-pointer flex-wrap items-center gap-3 p-3 text-left sm:flex-nowrap">
            <BikeIcon className="size-8 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold [font-stretch:106%]">{s.homePage.findBike}</span>
              <span className="block text-sm text-dim">{s.homePage.findBikeNote}</span>
            </span>
            <span className="btn btn-primary w-full shrink-0 sm:w-auto">{bike ? s.header.change : s.header.selectBike}</span>
          </button>
        </section>

        {bike && kit.length > 0 && (
          <section className="pt-10">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="h2">{s.homePage.forBike(bike.label)}</h2>
              <Link href={`/bike/${bike.configId}/service-kit`} className="link inline-flex min-h-12 shrink-0 items-center text-sm font-semibold whitespace-nowrap">{s.homePage.viewAll}</Link>
            </div>
            <PartGrid parts={kit} bike={bikeContext(saved)} />
          </section>
        )}
        <section className="pt-10">
          <h2 className="h2 mb-3">{s.homePage.models}</h2>
          {MAKES.filter((mk) => MODELS.some((m) => m.configs[0].makeId === mk.id)).map((mk) => (
            <div key={mk.id} className="mb-4">
              <h3 className="mb-2 text-lg font-extrabold [font-stretch:108%]">{mk.name}</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-3">
                {MODELS.filter((m) => m.configs[0].makeId === mk.id).map((m) => (
                  <li key={m.id}>
                    <Link href={`/bike/${m.configs[0].id}`} className="card flex h-full min-h-24 flex-col justify-center p-3">
                      <span className="font-bold [font-stretch:106%]">{m.name}</span>
                      <span className="text-sm text-dim">{s.homePage.variants(m.configs.length)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="text-dim">{s.homePage.comingSoon(MAKES.filter((mk) => !MODELS.some((m) => m.configs[0].makeId === mk.id)).map((mk) => mk.name).join(", "))}</p>
        </section>
      </div>

      {/* how the shop works: a black band, the logo's wheel colour, so the page ends on weight */}
      <section className="slant-top mt-8 -mb-12 bg-bar text-white">
        <div className="shell pt-16 pb-10">
          <h2 className="h2 mb-6">{s.homePage.why}</h2>
          <ul className="grid gap-px bg-white/20 md:grid-cols-3">
            {s.homePage.facts.map(([title, body]) => (
              <li key={title} className="bg-bar py-5 md:px-6 md:first:pl-0 md:last:pr-0">
                <h3 className="text-lg font-extrabold [font-stretch:108%]">{title}</h3>
                <p className="mt-1 text-bar-dim">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
