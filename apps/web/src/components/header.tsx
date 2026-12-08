"use client";

import { ChevronDown, Menu, Motorbike, Search, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { s } from "@/lib/strings";
import { SearchForm } from "./search-form";

type Props = { count: number; bike: { configId: string; label: string; paint?: string } | null };

export function Header({ count, bike }: Props) {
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
  const icon = "grid size-12 shrink-0 cursor-pointer place-items-center rounded-card hover:bg-white/10";

  return (
    <header className="on-bar sticky top-0 z-40 bg-bar text-white">
      <div className="shell flex min-h-16 items-center gap-1 px-2 md:gap-4 md:px-4">
        <button type="button" popoverTarget="menu" className={icon} aria-label={s.nav.menu}><Menu aria-hidden="true" /></button>
        <Link href="/" className="flex min-h-12 min-w-0 shrink-0 items-center text-base leading-tight font-bold md:text-lg">
          {s.brand}
        </Link>
        <div className="mx-auto hidden max-w-2xl min-w-0 flex-1 text-ink lg:block"><SearchForm id="q-desktop" /></div>
        <div className="ml-auto flex items-center gap-1">
          {!openSearch && <Link href="/search" className={`${icon} lg:hidden`} aria-label={s.header.searchLabel}><Search aria-hidden="true" /></Link>}
          <button type="button" popoverTarget="bike-sheet" className="hidden min-h-12 max-w-64 cursor-pointer items-center gap-2 rounded-card border border-white/30 px-3 text-sm hover:bg-white/10 sm:flex">
            <Motorbike aria-hidden="true" className="size-5 shrink-0" />
            <span className="truncate">{bike?.label ?? s.header.selectBike}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
          </button>
          <Link href="/cart" className={`${icon} relative`} aria-label={s.header.cartLabel(count)}>
            <ShoppingCart aria-hidden="true" />
            {count > 0 && <span className="absolute top-1 right-0 min-w-5 rounded-full bg-white px-1 text-center text-xs leading-5 font-bold text-bar">{count}</span>}
          </Link>
        </div>
      </div>

      {openSearch && (
        <div className="shell px-3 pb-3 text-ink lg:hidden">
          <SearchForm key={path} id="q-mobile" />
        </div>
      )}
      {/* the saved bike changes every result, so on phones it gets its own always-visible line */}
      <button type="button" popoverTarget="bike-sheet" className="flex min-h-12 w-full cursor-pointer items-center gap-2 border-t border-white/15 px-4 text-sm sm:hidden">
        <Motorbike aria-hidden="true" className="size-5 shrink-0 text-bar-dim" />
        <span className="min-w-0 flex-1 truncate text-left">{bike ? (bike.paint ? `${bike.label} · ${bike.paint}` : bike.label) : s.header.selectBike}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-bar-dim" />
      </button>

      {/* keyed by path so it closes after navigating */}
      <nav key={path} id="menu" popover="auto" className="drawer" aria-label={s.nav.menu}>
        <div className="flex items-center justify-between">
          <p className="font-bold">{s.brand}</p>
          <button type="button" popoverTarget="menu" popoverTargetAction="hide" className="grid size-12 cursor-pointer place-items-center" aria-label={s.close}><X aria-hidden="true" /></button>
        </div>
        <ul className="row-list border-y border-line">
          {links.map(([href, label]) => (
            <li key={label}>
              <Link href={href} aria-current={href === path ? "page" : undefined} className="flex min-h-12 items-center aria-[current=page]:font-semibold aria-[current=page]:text-accent">{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
