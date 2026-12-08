import { X } from "lucide-react";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { Header } from "@/components/header";
import { BikePicker } from "@/features/bike/picker";
import { cartLines, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { describeBike, MODELS, pickerModels } from "@/server/bike";
import { CATEGORIES } from "@/server/catalog";
import "./globals.css";

const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-plex" });

export const metadata: Metadata = {
  title: { default: `${s.brand}: ${s.tagline}`, template: `%s | ${s.brand}` },
  description: s.tagline,
  // demo data must not be indexed as if it were a real shop
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1d232a", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [saved, cart] = await Promise.all([savedBike(), cartLines()]);
  const bike = describeBike(saved);
  return (
    <html lang="en-IN" className={plex.variable}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn btn-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">{s.skip}</a>
        <p className="border-b border-line bg-surface px-4 py-1 text-center text-xs text-dim">{s.demo.bar}</p>
        <Header count={cart.reduce((n, l) => n + l.q, 0)} bike={bike && { configId: bike.configId, label: bike.label, paint: bike.paint }} />
        <div key={saved ? `${saved.configId}.${saved.colourId}` : "none"} id="bike-sheet" popover="auto" className="sheet sm:!inset-0 sm:!m-auto sm:!h-fit sm:!max-w-md sm:!rounded-card">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="h2">{s.picker.title}</p>
            <button type="button" popoverTarget="bike-sheet" popoverTargetAction="hide" className="grid size-12 cursor-pointer place-items-center" aria-label={s.close}><X aria-hidden="true" /></button>
          </div>
          <BikePicker models={pickerModels()} idPrefix="sheet" initial={saved ?? undefined} />
        </div>
        <main id="main" className="flex-1 pb-12">{children}</main>
        <footer className="border-t border-line bg-surface py-8 text-sm text-dim">
          <div className="shell grid gap-8 md:grid-cols-[1fr_1fr_1fr]">
            <nav aria-label={s.nav.categories}>
              <p className="mb-1 font-semibold text-ink">{s.nav.categories}</p>
              <ul className="grid grid-cols-2 gap-x-4">
                {CATEGORIES.map((c) => <li key={c.id}><Link href={`/c/${c.id}`} className="flex min-h-12 items-center hover:text-accent">{c.name}</Link></li>)}
              </ul>
            </nav>
            <nav aria-label={s.nav.bikes}>
              <p className="mb-1 font-semibold text-ink">{s.nav.bikes}</p>
              <ul className="grid grid-cols-2 gap-x-4">
                {MODELS.map((m) => <li key={m.id}><Link href={`/bike/${m.configs[0].id}`} className="flex min-h-12 items-center hover:text-accent">{m.name}</Link></li>)}
              </ul>
            </nav>
            <div className="space-y-3">
              <p>{s.footer.independent}</p>
              <p>{s.footer.demo}</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
