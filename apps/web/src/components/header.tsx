"use client";

import { CartCount } from "@/components/cart-count";
import { ChevronDown, Menu, Search, ShoppingCart, X } from "lucide-react";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { s } from "@/lib/strings";
import { LogoPart } from "./logo";
import { BikeIcon } from "./icons";
import { SearchForm } from "./search-form";

type Props = { count: number; bike: { configId: string; label: string; paint?: string; hasKit: boolean } | null; anyBike?: boolean };

export function Header({ count, bike, anyBike = false }: Props) {
  const path = usePathname();
  // as on Boodmo: the search row is open on the home and search pages, an icon elsewhere on phones
  const openSearch = path === "/" || path === "/search";
  // drawings and the kit belong to one bike, so they appear once there is one (and only if its book has them)
  const shop: [string, string][] = [
    ["/categories", s.nav.categories],
    ...(bike ? [[`/bike/${bike.configId}/diagrams`, s.diagrams.title] as [string, string]] : []),
    ...(bike?.hasKit ? [[`/bike/${bike.configId}/service-kit`, s.nav.service] as [string, string]] : []),
    ["/garage", s.nav.garage],
  ];
  const links: [string, string][] = [["/", s.home], ...shop, ["/cart", s.nav.cart], ["/about", s.footer.about]];
  // phones: the icon alone in a 48px square; from lg there is room for its name
  const icon = "flex h-12 min-w-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-card text-sm font-semibold hover:bg-ground lg:px-3";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface text-ink">
      <div className="shell flex min-h-16 items-center gap-1 px-2 md:min-h-[4.5rem] md:gap-4 md:px-4">
        <button type="button" popoverTarget="menu" className={`${icon} lg:-ml-3`} aria-label={s.nav.menu}><Menu aria-hidden="true" /><span aria-hidden="true" className="hidden lg:inline">{s.nav.menu}</span></button>
        {/* phones show the wordmark alone (the bike is too small to read there); from md the bike joins it */}
        <Link href="/" aria-label={s.brand} className="flex min-h-12 min-w-0 shrink-0 items-center gap-3">
          <LogoPart part="mark" className="hidden h-[1.375rem] min-[380px]:block min-[430px]:h-8 md:h-10" />
          <LogoPart part="word" named className="h-[1.3rem] min-[350px]:h-[1.625rem] min-[380px]:h-[1.375rem] min-[430px]:h-[1.875rem]" />
        </Link>
        <div className="mx-auto hidden max-w-2xl min-w-0 flex-1 lg:block"><SearchForm id="q-desktop" /></div>
        <div className="ml-auto flex items-center gap-1">
          {!openSearch && <Link href="/search" className={`${icon} lg:hidden`} aria-label={s.header.searchLabel}><Search aria-hidden="true" /></Link>}
          <Link href="/cart" className={`${icon} lg:-mr-3 lg:gap-3.5`} aria-label={s.header.cartLabel(count)}>
            <span data-cart className="relative"><ShoppingCart aria-hidden="true" /><CartCount count={count} /></span>
            <span aria-hidden="true" className="hidden lg:inline">{s.nav.cart}</span>
          </Link>
        </div>
      </div>

      {openSearch && (
        <div className="shell px-3 pb-3 lg:hidden">
          <SearchForm key={path} id="q-mobile" />
        </div>
      )}

      {/* the saved bike changes every result, so it has one always-visible line at every width */}
      <div className="on-bar bg-bar text-white">
      <div className="shell flex items-stretch justify-between gap-8 px-4 text-sm">
        <button type="button" popoverTarget="bike-sheet" className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 lg:flex-none">
          <BikeIcon className="size-6 shrink-0 text-bar-dim" />
          <span className="hidden shrink-0 text-xs font-bold tracking-[0.1em] text-bar-dim uppercase [font-stretch:112%] sm:inline">{s.header.yourBike}</span>
          <span className="min-w-0 flex-1 py-1.5 text-left font-semibold [overflow-wrap:anywhere]">{bike ? (bike.paint ? `${bike.label} · ${bike.paint}` : bike.label) : anyBike ? s.header.anyBike : s.header.selectBike}</span>
          <span className="flex shrink-0 items-center gap-1 font-semibold"><span className="hidden underline underline-offset-4 min-[430px]:inline">{bike || anyBike ? s.header.change : ""}</span><ChevronDown aria-hidden="true" className="size-4 text-bar-dim" /></span>
        </button>
        {/* the menu's shop links in the open where there is room; phones have them in the menu */}
        <nav aria-label={s.nav.shop} className="hidden shrink-0 lg:block">
          <ul className="flex gap-7">
            {shop.map(([href, label]) => (
              <li key={href}><Link href={href} aria-current={href === path ? "page" : undefined} className="nav-link flex min-h-12 items-center font-semibold text-bar-dim hover:text-white aria-[current=page]:text-white">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
      </div>

      {/* NavFeedback closes it as a link is pressed, so it slides away while the next page loads */}
      <nav id="menu" popover="auto" className="drawer" aria-label={s.nav.menu}>
        <div className="flex items-center justify-between pt-2">
          <LogoPart part="full" named className="h-16" />
          <button type="button" popoverTarget="menu" popoverTargetAction="hide" className="grid size-12 cursor-pointer place-items-center" aria-label={s.close}><X aria-hidden="true" /></button>
        </div>
        <ul className="row-list mt-2 border-y border-line">
          {links.map(([href, label]) => (
            <li key={label}>
              <Link href={href} aria-current={href === path ? "page" : undefined} className="flex min-h-12 items-center aria-[current=page]:font-bold aria-[current=page]:text-accent">{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
