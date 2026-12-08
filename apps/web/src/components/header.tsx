"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { s } from "@/lib/strings";
import { GT650 } from "@/server/bike";
import { PixelIcon, type IconName } from "./pixel-icon";

const BIKE = `/bike/${GT650.id}`;
const NAV: { href: string; label: string; icon: IconName; match: RegExp }[] = [
  { href: "/", label: s.nav.home, icon: "home", match: /^\/$/ },
  { href: "/categories", label: s.nav.parts, icon: "engine", match: /^\/(categories|c\/|parts|search)/ },
  { href: `${BIKE}/diagrams`, label: s.nav.drawings, icon: "drawing", match: /\/diagrams/ },
  { href: "/garage", label: s.nav.garage, icon: "bike", match: /^\/garage|\/bike\/[^/]+$/ },
];

export function SearchForm({ id, initial = "" }: { id: string; initial?: string }) {
  return (
    <form action="/search" role="search" className="flex w-full gap-2">
      <label htmlFor={id} className="sr-only">{s.header.searchLabel}</label>
      <input id={id} name="q" type="search" required maxLength={80} defaultValue={initial} placeholder={s.header.searchPlaceholder} className="field min-w-0 flex-1" enterKeyHint="search" />
      <button className="btn btn-quiet w-14" aria-label={s.header.search}>
        <PixelIcon name="search" size={20} />
      </button>
    </form>
  );
}

export function Header({ bikeLabel, count }: { bikeLabel: string | null; count: number }) {
  const path = usePathname();
  // "GT 650 · Ventura Blue": on a phone only the paint fits, and it is the part that matters
  const [model, paint] = bikeLabel?.split(" · ") ?? [];
  const home = path === "/";
  const search = !home && !path.startsWith("/checkout") && path !== "/search";
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-night">
      <div className="shell flex min-h-16 items-center gap-2 md:gap-5">
        <Link href="/" className="pixel flex min-h-12 shrink-0 items-center text-[1.35rem] leading-[0.8] md:text-3xl">
          <span>
            <span className="block text-gold md:inline">Spares </span>
            <span className="block md:inline">on Demand</span>
          </span>
        </Link>
        <nav aria-label="Main" className="hidden gap-1 md:flex">
          {NAV.slice(1, 3).map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.match.test(path) ? "page" : undefined} className="flex min-h-12 items-center px-2 font-semibold hover:text-cyan aria-[current=page]:text-gold">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden min-w-0 flex-1 md:flex">{search && <SearchForm id="q-desktop" />}</div>
        <Link href="/garage" className="btn btn-ghost ml-auto min-w-0 !shrink px-2 text-sm">
          <PixelIcon name="bike" size={18} className="shrink-0" />
          <span className="truncate">
            {paint ? <><span className="max-md:sr-only">{model} · </span>{paint}</> : (bikeLabel ?? s.header.addBike)}
          </span>
        </Link>
        <Link href="/cart" className="btn btn-quiet relative w-14 shrink-0 px-0" aria-label={s.header.cartLabel(count)}>
          <PixelIcon name="cart" size={22} />
          {count > 0 && <span className="absolute -top-2 -right-1 min-w-5 bg-gold px-1 text-center text-xs leading-5 font-bold text-night">{count}</span>}
        </Link>
      </div>
      {search && (
        <div className="shell pb-2 md:hidden">
          <SearchForm id="q-mobile" />
        </div>
      )}
    </header>
  );
}

export function BottomNav() {
  const path = usePathname();
  if (path.startsWith("/checkout")) return null;
  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t-2 border-line bg-night pb-[env(safe-area-inset-bottom)] md:hidden">
      {NAV.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.match.test(path) ? "page" : undefined} className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold text-dim aria-[current=page]:text-gold">
          <PixelIcon name={item.icon} size={20} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
