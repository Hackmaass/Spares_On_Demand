import { MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "@/components/link";
import { LogoPart } from "@/components/logo";
import { PageEnter } from "@/components/page-enter";
import { shopWhatsAppUrl } from "@/lib/shop";
import { s } from "@/lib/strings";
import { ACCESSORIES, accessoryById, ACCESSORY_CATEGORY, accessoryLabel, brandOf, fitText, listedFor, listOf, priceRequestUrl, TYPES, type Accessory, type Fit } from "@/server/accessories";
import { listAccessories, MAKES, modelsOf, type AccessoryFilter } from "@/server/accessories/list";

const PATH = `/c/${ACCESSORY_CATEGORY}`;
const PREVIEW = 8;
const PAGE = 48;

const href = (query: Record<string, string | undefined>) => {
  const next = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => !!e[1]));
  return next.size ? `${PATH}?${next}` : PATH;
};

/** The category page's body: a bike finder, then the product types, or the products once a type or a bike is chosen. */
export function AccessoryBrowse({ filter, page }: { filter: AccessoryFilter; page?: string }) {
  const { type, make, model } = filter;
  const bike = [make, model].filter(Boolean).join(" ");
  const groups = type || bike ? listAccessories(filter) : [];
  const total = groups.reduce((count, g) => count + g.items.length, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const current = type ? Math.min(pages, Math.max(1, Number.parseInt(page ?? "", 10) || 1)) : 1;
  return (
    <>
      <p className="mb-4 max-w-prose text-pretty text-dim">{s.accessories.note}</p>
      <FinderForm filter={filter} />
      {/* keyed by the filter, so a new list comes in the way a new page does */}
      <PageEnter key={href({ ...filter, page })} list>
        {!type && !bike ? (
          <ul className="rise grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3">
            {TYPES.map((t, i) => (
              <li key={t.id}>
                <Link href={href({ type: t.id })} className="card flex h-full flex-col p-3">
                  <Picture a={accessoryById(t.cover)!} sizes="(min-width: 1024px) 15rem, (min-width: 640px) 30vw, 45vw" first={i < 2} />
                  <span className="leading-tight font-bold">{t.name}</span>
                  <span className="mt-0.5 text-sm text-dim">{s.accessories.products(ACCESSORIES.filter((a) => a.typeId === t.id).length)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : !total ? (
          <div className="card p-4">
            <p className="font-semibold">{s.accessories.none(bike)}</p>
            <p className="mt-1 mb-4 max-w-prose text-dim">{s.accessories.noneHelp}</p>
            <a href={shopWhatsAppUrl(s.accessories.askText(s.accessories.title(TYPES.find((t) => t.id === type)?.name, bike).toLowerCase()))} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <MessageCircle aria-hidden="true" className="size-5" />{s.list.askUs}
            </a>
          </div>
        ) : type ? (
          <>
            <p className="mb-3 text-sm text-dim">{s.accessories.products(total)}</p>
            <AccessoryGrid items={groups[0].items.slice((current - 1) * PAGE, current * PAGE).map((l) => l.a)} matched={bike ? new Map(groups[0].items.map((l) => [l.a.id, l.matched])) : undefined} level={2} first />
            {pages > 1 && (
              <nav aria-label={s.list.page(current, pages)} className="mt-4 flex items-center justify-between gap-2">
                {current > 1 ? <Link className="btn btn-outline" href={href({ ...filter, page: String(current - 1) })}>{s.list.previous}</Link> : <span />}
                <span className="text-sm text-dim">{s.list.page(current, pages)}</span>
                {current < pages ? <Link className="btn btn-outline" href={href({ ...filter, page: String(current + 1) })}>{s.list.next}</Link> : <span />}
              </nav>
            )}
          </>
        ) : (
          groups.map(({ type: t, items }, i) => (
            <section key={t.id} aria-labelledby={`type-${t.id}`} className="mb-10">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
                <h2 id={`type-${t.id}`} className="h2">{t.name}</h2>
                <p className="text-sm text-dim">{s.accessories.products(items.length)}</p>
              </div>
              <AccessoryGrid items={items.slice(0, PREVIEW).map((l) => l.a)} matched={new Map(items.map((l) => [l.a.id, l.matched]))} first={i === 0} />
              {items.length > PREVIEW && <Link href={href({ ...filter, type: t.id })} className="btn btn-outline mt-4">{s.accessories.seeAll(items.length, t.name)}</Link>}
            </section>
          ))
        )}
      </PageEnter>
    </>
  );
}

/** A plain GET form: the choice is in the address, so it works without scripts, can be shared, and Back works. NavFeedback submits it without a reload. */
function FinderForm({ filter: { type, make, model } }: { filter: AccessoryFilter }) {
  const label = "mb-1 block text-sm font-semibold";
  return (
    <form key={`${type}.${make}.${model}`} action={PATH} role="search" aria-label={s.accessories.find} className="card mb-6 grid grid-cols-2 items-end gap-3 p-4 lg:grid-cols-[1fr_1fr_1fr_auto]">
      <div className="min-w-0">
        <label htmlFor="acc-make" className={label}>{s.accessories.make}</label>
        <select id="acc-make" name="make" defaultValue={make ?? ""} className="field">
          <option value="">{s.accessories.anyMake}</option>
          {MAKES.map((m) => <option key={m}>{m}</option>)}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor="acc-model" className={label}>{s.accessories.model}</label>
        <input id="acc-model" name="model" defaultValue={model} maxLength={60} autoComplete="off" placeholder={s.accessories.modelHint} list={make ? "acc-models" : undefined} className="field" />
        {make && <datalist id="acc-models">{modelsOf(make).map((m) => <option key={m} value={m} />)}</datalist>}
      </div>
      <div className="col-span-2 min-w-0 lg:col-span-1">
        <label htmlFor="acc-type" className={label}>{s.accessories.type}</label>
        <select id="acc-type" name="type" defaultValue={type ?? ""} className="field">
          <option value="">{s.accessories.anyType}</option>
          {TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div className="col-span-2 flex gap-2 lg:col-span-1">
        <button className="btn btn-primary flex-1">{s.accessories.show}</button>
        {(type || make || model) && <Link href={PATH} className="btn btn-quiet">{s.accessories.clear}</Link>}
      </div>
    </form>
  );
}

/** The catalogue picture on a fixed 4:3 panel, so a loading picture never moves the page. The name beside it says what it is. */
export function Picture({ a, sizes, first = false, alt = "", className = "mb-3" }: { a: Accessory; sizes: string; first?: boolean; alt?: string; className?: string }) {
  return (
    <span className={`relative block aspect-[4/3] overflow-hidden bg-ground ${className}`}>
      {a.image ? (
        <Image src={a.image.src} alt={alt} fill loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} sizes={sizes} className={a.image.kind === "photo" ? "object-cover" : "object-contain p-2 sm:p-3"} />
      ) : (
        // the catalogue has no picture of this product: a faint logo keeps the grid even
        <span className="grid size-full place-items-center"><LogoPart part="full" className="h-16 opacity-20 grayscale" /></span>
      )}
    </span>
  );
}

/** The bikes line on a card: the bikes the filter matched, or whom the catalogue lists it for. */
function bikesLine(a: Accessory, matched?: Fit[]): string {
  if (matched?.length === 1) return [fitText(matched[0]), matched[0].note].filter(Boolean).join(". ");
  if (matched?.length) return listOf([...new Set(matched.map((f) => f.model))]);
  if (a.fits.length) return listedFor(a);
  return a.universal ? s.accessories.universal : s.accessories.askBike;
}

function AccessoryCard({ a, matched, level, first }: { a: Accessory; matched?: Fit[]; level: 2 | 3; first: boolean }) {
  const shop = process.env.ORDER_WHATSAPP || s.footer.whatsapp;
  const Name = `h${level}` as const;
  return (
    <li className="card tap-row flex min-w-0 flex-col p-3">
      <Picture a={a} first={first} sizes="(min-width: 1280px) 18rem, (min-width: 768px) 30vw, 45vw" />
      <p className="text-xs text-dim">{brandOf(a).name}</p>
      <Name className="leading-tight font-bold break-words"><Link href={`/accessories/${a.id}`} className="tap-row-link hover:text-accent">{a.name}</Link></Name>
      {a.code && <p className="partno text-sm">{a.code}</p>}
      <p className="mt-1.5 mb-3 text-sm text-pretty break-words text-dim">{bikesLine(a, matched)}</p>
      <a href={priceRequestUrl(shop, a)} target="_blank" rel="noopener noreferrer" aria-label={`${s.accessories.askPrice}: ${accessoryLabel(a)}`} className="btn btn-quiet mt-auto w-full !px-2">
        <MessageCircle aria-hidden="true" className="size-5 shrink-0 max-sm:hidden" />{s.accessories.askPrice}
      </a>
    </li>
  );
}

/** `first`: this grid opens the page, so its first pictures load straight away. `matched`: the bikes a filter found, by product. */
export function AccessoryGrid({ items, matched, level = 3, first = false }: { items: Accessory[]; matched?: Map<string, Fit[]>; level?: 2 | 3; first?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 xl:grid-cols-4">
      {items.map((a, i) => <AccessoryCard key={a.id} a={a} matched={matched?.get(a.id)} level={level} first={first && i < 2} />)}
    </ul>
  );
}
