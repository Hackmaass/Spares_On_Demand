import Link from "@/components/link";
import { ChevronRight } from "lucide-react";
import { BikeIcon } from "@/components/icons";
import { CategoryGrid } from "@/components/category-grid";
import { PartGrid } from "@/components/part-card";
import { BikePicker } from "@/features/bike/picker";
import { jsonLd, SITE_URL } from "@/lib/seo";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { terms } from "@/lib/terms";
import { bikeContext, describeBike, MAKES, MODELS, pickerMakes } from "@/server/bike";
import { CATEGORIES, serviceBasket } from "@/server/catalog";

// tells Google the site is the business "Spares on Demand" and which profiles are the same business
const BRAND_LD = [
  { "@context": "https://schema.org", "@type": "Organization", name: s.brand, legalName: terms.legalName, url: SITE_URL, telephone: s.footer.phone, email: s.footer.email, logo: `${SITE_URL}/icon.png`, sameAs: [s.footer.instagramHref, s.footer.facebookHref] },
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
        <div className="shell grid gap-6 lg:grid-cols-[1fr_24rem] lg:items-center lg:gap-14">
          <div>
            <h1 className="display">{s.homePage.title}</h1>
            <p className="mt-4 max-w-md text-lg">{bike ? s.picker.bodySaved : s.picker.body}</p>
          </div>
          <div className="hero-card p-4 md:p-5">
            {bike ? (
              // the bike is known: say which one and lead to its parts, instead of the same four questions again
              <>
                <div className="flex items-center gap-4">
                  <BikeIcon className="size-12 shrink-0 text-accent" />
                  <p className="min-w-0 flex-1">
                    <span className="block text-sm text-dim">{s.header.yourBike}</span>
                    <span className="block text-xl leading-tight font-extrabold break-words [font-stretch:108%]">{bike.label}</span>
                    {bike.paint && <span className="block text-sm text-dim">{bike.paint}</span>}
                  </p>
                </div>
                <Link href={`/bike/${bike.configId}`} className="btn btn-primary mt-4 w-full">{s.bike.shop}</Link>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link href={`/bike/${bike.configId}/diagrams`} className="btn btn-quiet">{s.diagrams.title}</Link>
                  <button type="button" popoverTarget="bike-sheet" className="btn btn-quiet">{s.bike.change}</button>
                </div>
              </>
            ) : (
              <BikePicker makes={pickerMakes()} idPrefix="home" />
            )}
          </div>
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
              <ul className="rise grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-3">
                {MODELS.filter((m) => m.configs[0].makeId === mk.id).map((m) => (
                  <li key={m.id}>
                    <Link href={`/bike/${m.configs[0].id}`} className="card flex h-full min-h-16 items-center justify-between gap-2 px-3 py-2.5">
                      <span className="min-w-0">
                        <span className="block leading-tight font-bold break-words [font-stretch:106%]">{m.name}</span>
                        <span className="text-sm text-dim">{s.homePage.variants(m.configs.length)}</span>
                      </span>
                      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-dim" />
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
