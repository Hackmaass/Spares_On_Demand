import type { Metadata, Viewport } from "next";
import { Barlow, Jersey_10 } from "next/font/google";
import Link from "next/link";
import { BottomNav, Header } from "@/components/header";
import { cartLines, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { colourName, GT650 } from "@/server/bike";
import { CATEGORIES } from "@/server/catalog";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });
const jersey = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--font-jersey" });

export const metadata: Metadata = {
  title: { default: `${s.brand}: ${s.tagline}`, template: `%s | ${s.brand}` },
  description: s.home.sub,
  // demo data must not be indexed as if it were a real shop
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#07070f", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [bike, cart] = await Promise.all([savedBike(), cartLines()]);
  const bikeLabel = bike ? (bike.colourId ? `GT 650 · ${colourName(bike.colourId)}` : "GT 650") : null;
  return (
    <html lang="en-IN" className={`${barlow.variable} ${jersey.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn btn-gold sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">{s.skip}</a>
        <p className="border-b-2 border-line bg-panel px-4 py-1 text-center text-sm text-dim">{s.demo.bar} <span className="max-md:hidden">{s.demo.barMore}</span></p>
        <Header bikeLabel={bikeLabel} count={cart.reduce((n, l) => n + l.q, 0)} />
        <main id="main" className="flex-1">{children}</main>
        <footer className="mt-16 border-t-2 border-line bg-panel pt-8 pb-24 text-sm text-dim md:pb-8">
          <div className="shell grid gap-8 md:grid-cols-[2fr_1fr]">
            <nav aria-label={s.list.allCategories} className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
              {CATEGORIES.map((c) => (
                <Link key={c.id} href={`/c/${c.id}`} className="flex min-h-12 items-center hover:text-cyan">{c.name}</Link>
              ))}
              <Link href={`/bike/${GT650.id}/service-kit`} className="flex min-h-12 items-center hover:text-cyan">{s.nav.service}</Link>
              <Link href={`/bike/${GT650.id}`} className="flex min-h-12 items-center hover:text-cyan">{GT650.model}</Link>
            </nav>
            <div className="space-y-3">
              <p>{s.footer.independent}</p>
              <p>{s.footer.demo}</p>
            </div>
          </div>
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
