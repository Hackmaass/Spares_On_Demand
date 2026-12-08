import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { removeBike, saveBike } from "@/app/actions";
import { SearchForm } from "@/components/header";
import { PaintChoices } from "@/components/fit";
import { PixelIcon } from "@/components/pixel-icon";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { GT650 } from "@/server/bike";

export const metadata: Metadata = { title: `${GT650.label} parts` };

export default async function BikePage({ params }: { params: Promise<{ configId: string }> }) {
  if ((await params).configId !== GT650.id) notFound();
  const bike = await savedBike();
  const base = `/bike/${GT650.id}`;
  return (
    <div className="shell pt-6">
      <h1 className="h1">{GT650.label}</h1>
      <div className="mt-5 grid gap-8 lg:grid-cols-2">
        <dl className="row-list border-y-2 border-line">
          {GT650.spec.map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4 py-2">
              <dt className="text-dim">{term}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <PaintChoices selected={bike?.colourId} label={s.bike.paint} />
          <p className="mt-2 text-sm text-dim">{s.bike.paintNote}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {bike ? (
              <>
                <p className="fit fit-FITS"><PixelIcon name="fits" size={12} />{s.bike.saved}</p>
                <form action={removeBike}><button className="btn btn-quiet">{s.bike.remove}</button></form>
              </>
            ) : (
              <form action={saveBike}><button className="btn btn-gold">{s.bike.save}</button></form>
            )}
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href={`${base}/diagrams`} className="btn btn-ghost"><PixelIcon name="drawing" size={18} />{s.home.drawings}</Link>
        <Link href="/categories" className="btn btn-ghost"><PixelIcon name="engine" size={18} />{s.home.categories}</Link>
        <Link href={`${base}/service-kit`} className="btn btn-ghost"><PixelIcon name="fits" size={18} />{s.nav.service}</Link>
      </div>
      <div className="mt-4 max-w-xl"><SearchForm id="q-bike" /></div>
    </div>
  );
}
