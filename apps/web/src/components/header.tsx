"use client";

import { ChevronDown, Menu, Search, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { s } from "@/lib/strings";
import { LogoPart } from "./logo";
import { BikeIcon } from "./icons";
import { SearchForm } from "./search-form";

type Props = { count: number; bike: { configId: string; label: string; paint?: string } | null; anyBike?: boolean };

export function Header({ count, bike, anyBike = false }: Props) {
  const path = usePathname();
  // as on Boodmo: the search row is open on the home and search pages, an icon elsewhere on phones
  const openSearch = path === "/" || path === "/search";
  const links: [string, string][] = [
    ["/", s.home],
    ["/categories", s.nav.categories],
    [bike ? `/bike/${bike.configId}/diagrams` : "/garage", s.nav.catalogue],
    ...(bike ? [[`/bike/${bike.configId}/service-kit`, s.nav.service] as [string, string]] : []),
    ["/garage", s.nav.garage],
    ["/cart", s.nav.cart],
  ];
  const icon = "grid size-12 shrink-0 cursor-pointer place-items-center rounded-card hover:bg-ground";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface text-ink">
      <div className="shell flex min-h-16 items-center gap-1 px-2 md:min-h-[4.5rem] md:gap-4 md:px-4">
        <button type="button" popoverTarget="menu" className={icon} aria-label={s.nav.menu}><Menu aria-hidden="true" /></button>
        {/* phones show the wordmark alone (the bike is too small to read there); from md the bike joins it */}
        <Link href="/" aria-label={s.brand} className="flex min-h-12 min-w-0 shrink-0 items-center gap-3">
          <LogoPart part="mark" className="hidden h-[1.375rem] min-[380px]:block min-[430px]:h-8 md:h-10" />
          <LogoPart part="word" named className="h-[1.625rem] min-[380px]:h-[1.375rem] min-[430px]:h-[1.875rem]" />
        </Link>
        <div className="mx-auto hidden max-w-2xl min-w-0 flex-1 lg:block"><SearchForm id="q-desktop" /></div>
        <div className="ml-auto flex items-center gap-1">
          {!openSearch && <Link href="/search" className={`${icon} lg:hidden`} aria-label={s.header.searchLabel}><Search aria-hidden="true" /></Link>}
          <Link href="/cart" className={`${icon} relative`} aria-label={s.header.cartLabel(count)}>
            <ShoppingCart aria-hidden="true" />
            {count > 0 && <span className="absolute top-1 right-0 min-w-5 rounded-full bg-accent px-1 text-center text-xs leading-5 font-bold text-white">{count}</span>}
          </Link>
        </div>
      </div>

      {openSearch && (
        <div className="shell px-3 pb-3 lg:hidden">
          <SearchForm key={path} id="q-mobile" />
        </div>
      )}

      {/* the saved bike changes every result, so it has one always-visible line at every width */}
      <button type="button" popoverTarget="bike-sheet" className="on-bar block w-full cursor-pointer bg-bar text-white">
        <span className="shell flex min-h-12 items-center gap-3 px-4 text-sm">
          <BikeIcon className="size-6 shrink-0 text-bar-dim" />
          <span className="hidden shrink-0 text-xs font-bold tracking-[0.1em] text-bar-dim uppercase [font-stretch:112%] sm:inline">{s.header.yourBike}</span>
          <span className="min-w-0 flex-1 py-1.5 text-left font-semibold [overflow-wrap:anywhere]">{bike ? (bike.paint ? `${bike.label} · ${bike.paint}` : bike.label) : anyBike ? s.header.anyBike : s.header.selectBike}</span>
          <span className="flex shrink-0 items-center gap-1 font-semibold"><span className="hidden underline underline-offset-4 min-[430px]:inline">{bike || anyBike ? s.header.change : ""}</span><ChevronDown aria-hidden="true" className="size-4 text-bar-dim" /></span>
        </span>
      </button>

      {/* keyed by path so it closes after navigating */}
      <nav key={path} id="menu" popover="auto" className="drawer" aria-label={s.nav.menu}>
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
