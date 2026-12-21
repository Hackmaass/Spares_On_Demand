import { X } from "lucide-react";
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { BootScreen } from "@/components/boot/boot-screen";
import { Header } from "@/components/header";
import { LogoPart } from "@/components/logo";
import { SocialLinks } from "@/components/social";
import { BikePicker } from "@/features/bike/picker";
import { SHOW_PRICES } from "@/lib/flags";
import { INDEXABLE, SITE_URL } from "@/lib/seo";
import { removeBike } from "@/app/actions";
import { cartLines, noBikeChosen, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { describeBike, MODELS, pickerMakes } from "@/server/bike";
import { CATEGORIES } from "@/server/catalog";
import "./globals.css";

// variable width + weight: wide heavy italic headings echo the wordmark, text stays upright at normal width
const archivo = Archivo({ subsets: ["latin"], style: ["normal", "italic"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${s.brand}: ${s.tagline}`, template: `%s | ${s.brand}` },
  description: s.tagline,
  // "./" is this page's own address without its query string, so filtered and paged lists all point at one canonical URL
  alternates: { canonical: "./" },
  openGraph: { siteName: s.brand, locale: "en_IN", type: "website" },
  // previews, local runs and tests are never indexed; the live deploy is (pages that must stay private say so themselves)
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover", interactiveWidget: "resizes-content" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [saved, cart, anyBike] = await Promise.all([savedBike(), cartLines(), noBikeChosen()]);
  const bike = describeBike(saved);
  return (
    <html lang="en-IN" className={archivo.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <BootScreen />
        <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">{s.skip}</a>
        <p className="bg-bar px-4 py-1.5 text-center text-xs text-balance text-bar-dim">{SHOW_PRICES ? s.demo.bar : s.request.bar}</p>
        <Header count={cart.reduce((n, l) => n + l.q, 0)} bike={bike && { configId: bike.configId, label: bike.label, paint: bike.paint }} anyBike={anyBike} />
        <div key={saved ? `${saved.configId}.${saved.colourId}` : anyBike ? "any" : "none"} id="bike-sheet" popover="auto" className="sheet sm:!inset-0 sm:!m-auto sm:!h-fit sm:!max-w-md sm:!border-t-0 sm:!border-l-4 sm:!border-l-accent">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="h2">{s.picker.title}</p>
            <button type="button" popoverTarget="bike-sheet" popoverTargetAction="hide" className="grid size-12 cursor-pointer place-items-center" aria-label={s.close}><X aria-hidden="true" /></button>
          </div>
          <BikePicker makes={pickerMakes()} idPrefix="sheet" initial={saved ?? undefined} />
          {!anyBike && (
            <form action={removeBike} className="mt-3 border-t border-line pt-3">
              <button className="btn btn-quiet w-full">{s.bike.shopWithout}</button>
              <p className="mt-2 text-sm text-dim">{s.bike.shopWithoutNote}</p>
            </form>
          )}
        </div>
        <main id="main" className="flex-1 pb-12">{children}</main>
        <footer className="on-bar bg-bar text-sm text-bar-dim">
          <div className="shell grid gap-8 py-10 md:grid-cols-[auto_1.5fr_1fr_1.2fr]">
            <div className="space-y-6">
              <div className="w-fit bg-surface p-3"><LogoPart part="full" named className="h-20" /></div>
              <SocialLinks />
            </div>
            <nav aria-label={s.nav.categories}>
              <p className="mb-1 text-base font-extrabold text-white [font-stretch:108%]">{s.nav.categories}</p>
              <ul className="grid grid-cols-2 gap-x-4">
                {CATEGORIES.map((c) => <li key={c.id}><Link href={`/c/${c.id}`} className="flex min-h-12 items-center hover:text-white hover:underline">{c.name}</Link></li>)}
              </ul>
            </nav>
            <nav aria-label={s.nav.bikes}>
              <p className="mb-1 text-base font-extrabold text-white [font-stretch:108%]">{s.nav.bikes}</p>
              <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
                {MODELS.map((m) => <li key={m.id}><Link href={`/bike/${m.configs[0].id}`} className="flex min-h-12 items-center hover:text-white hover:underline">{m.name}</Link></li>)}
              </ul>
            </nav>
            <div className="space-y-3">
              <Link href="/about" className="flex min-h-12 w-fit items-center font-bold text-white underline underline-offset-4">{s.footer.about}</Link>
              <p>{s.footer.independent}</p>
              <p>{SHOW_PRICES ? s.footer.demo : s.request.footer}</p>
            </div>
          </div>
          {/* the plate's own red banner: address and phone in white */}
          <div className="bg-accent text-white">
            <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-3 text-base font-bold [font-stretch:112%]">
              <span>{s.footer.web}</span>
              <a href={s.footer.phoneHref} className="flex min-h-12 items-center underline underline-offset-4">{s.footer.phone}</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
