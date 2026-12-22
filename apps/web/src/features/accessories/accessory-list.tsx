import { ChevronDown, MessageCircle } from "lucide-react";
import Image from "next/image";
import { CategoryIcon } from "@/components/icons";
import { LogoPart } from "@/components/logo";
import { s } from "@/lib/strings";
import { ACCESSORIES, accessoryLabel, BRANDS, priceRequestUrl, type Accessory } from "@/server/accessories";
import type { CategoryId } from "@/server/catalog";

// brand headers borrow the category glyphs instead of drawing new ones: the product type is what the icon says
const BRAND_ICON: Record<string, CategoryId> = { "red-rooster": "exhaust", "rlz-carbon": "body", powertronic: "electrical", "pro-spec": "controls", mototredz: "accessories" };

/** Performance accessories by brand. Fit is what each brand's catalogue states; no price, no brand pictures. */
export function AccessoryList() {
  return (
    <>
      <p className="mb-4 max-w-prose text-pretty text-dim">{s.accessories.note}</p>
      <nav aria-label={s.accessories.brands} className="mb-8 flex flex-wrap gap-2">
        {BRANDS.map((brand) => <a key={brand.id} href={`#brand-${brand.id}`} className="btn btn-quiet">{brand.name}</a>)}
      </nav>
      {BRANDS.map((brand, i) => {
        const items = ACCESSORIES.filter((a) => a.brandId === brand.id);
        return (
          <section key={brand.id} id={`brand-${brand.id}`} aria-labelledby={`brand-${brand.id}-title`} className="mb-10 scroll-mt-4">
            <header className="mb-4 flex items-center gap-3 border-t-2 border-ink pt-3">
              <span className="grid size-12 shrink-0 place-items-center border border-line bg-surface"><CategoryIcon id={BRAND_ICON[brand.id]} className="size-7 text-accent" /></span>
              <div className="min-w-0 flex-1">
                <h2 id={`brand-${brand.id}-title`} className="text-xl font-extrabold break-words [font-stretch:108%]">{brand.name}</h2>
                <p className="text-sm text-dim">{brand.kind}</p>
              </div>
              <p className="shrink-0 text-sm text-dim">{s.accessories.products(items.length)}</p>
            </header>
            <AccessoryGrid items={items} first={i === 0} />
          </section>
        );
      })}
    </>
  );
}

/** One product card. `showBrand` adds the brand above the name, for lists that mix brands (search). */
function AccessoryCard({ a, showBrand = false, first = false }: { a: Accessory; showBrand?: boolean; first?: boolean }) {
  const shop = process.env.ORDER_WHATSAPP || s.footer.whatsapp;
  const brandName = showBrand ? BRANDS.find((b) => b.id === a.brandId)?.name : undefined;
  return (
    <li className="card flex flex-col p-4">
      {/* fixed ratio so a loading picture never moves the card; alt is empty because the heading below names the product */}
      <div className="relative mb-3 aspect-[4/3] bg-ground">
        {a.image ? (
          <Image src={a.image.src} alt="" fill loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw" className={a.image.kind === "photo" ? "object-cover" : "object-contain p-3"} />
        ) : (
          // the catalogue has no picture of this product: a faint logo keeps the grid even
          <div className="grid size-full place-items-center"><LogoPart part="full" className="h-16 opacity-20 grayscale" /></div>
        )}
      </div>
      {brandName && <p className="mb-0.5 text-sm text-dim">{brandName}</p>}
      <h3 className="text-lg font-extrabold break-words [font-stretch:108%]">{a.name}</h3>
      {a.kind && <p className="mt-0.5 text-sm text-pretty text-dim">{a.kind}</p>}
      <dl className="mt-3 grid gap-3 border-t border-line pt-3 text-sm">
        {a.finishes && (
          <div className="grid grid-cols-[5.25rem_1fr] gap-x-3 md:grid-cols-1 md:gap-y-1">
            <dt className="py-1 text-dim md:py-0">{s.accessories.finishes}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {a.finishes.map((f) => <span key={f} className="border border-line bg-ground px-2 py-1">{f}</span>)}
            </dd>
          </div>
        )}
        <div className="grid grid-cols-[5.25rem_1fr] gap-x-3 md:grid-cols-1 md:gap-y-1">
          <dt className="text-dim">{s.accessories.listedFor}</dt>
          <dd>
            {a.fits.length === 0 ? (
              <span>{s.accessories.noFits}</span>
            ) : a.fits.length > 6 ? (
              <details>
                <summary className="-my-3 flex min-h-12 cursor-pointer items-center justify-between gap-2 font-semibold">{s.accessories.bikes(a.fits.length)}<ChevronDown aria-hidden="true" className="size-5 shrink-0" /></summary>
                <ul className="row-list border-t border-line">{a.fits.map((f) => <li key={f} className="py-1.5 break-words">{f}</li>)}</ul>
              </details>
            ) : (
              // statements as long as a sentence each get their own line; short bike names run together
              a.fits.some((f) => f.length > 24)
                ? <span className="grid gap-1 font-semibold">{a.fits.map((f) => <span key={f} className="text-pretty">{f}</span>)}</span>
                : <span className="font-semibold text-pretty">{a.fits.join(", ")}</span>
            )}
          </dd>
        </div>
      </dl>
      {a.details && <p className="mt-3 text-sm text-pretty text-dim">{a.details}</p>}
      <div className="mt-auto pt-4">
        <a href={priceRequestUrl(shop, a)} target="_blank" rel="noopener noreferrer" aria-label={`${s.accessories.askPrice}: ${accessoryLabel(a)}`} className="btn btn-quiet w-full">
          <MessageCircle aria-hidden="true" className="size-5" />{s.accessories.askPrice}
        </a>
      </div>
    </li>
  );
}

/** `first`: this grid opens the page, so its first picture loads straight away. */
export function AccessoryGrid({ items, showBrand = false, first = false }: { items: Accessory[]; showBrand?: boolean; first?: boolean }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((a, i) => <AccessoryCard key={a.id} a={a} showBrand={showBrand} first={first && i === 0} />)}
    </ul>
  );
}
