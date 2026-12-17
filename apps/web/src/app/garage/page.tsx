import { Motorbike } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { removeBike } from "@/app/actions";
import { Crumbs } from "@/components/crumbs";
import { BikePicker } from "@/features/bike/picker";
import { noBikeChosen, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { describeBike, pickerModels } from "@/server/bike";

export const metadata: Metadata = { title: s.bike.garageTitle, ...PRIVATE };

export default async function Garage() {
  const saved = await savedBike();
  const bike = describeBike(saved);
  const anyBike = await noBikeChosen();
  return (
    <div className="shell max-w-2xl">
      <Crumbs items={[{ label: s.bike.garageTitle }]} />
      <h1 className="h1 mb-4">{s.bike.garageTitle}</h1>
      {bike ? (
        <div className="card mb-4 flex flex-wrap items-center gap-3 p-4">
          <Motorbike aria-hidden="true" className="size-8 text-accent" strokeWidth={1.5} />
          <p className="min-w-0 flex-1 font-semibold">
            {bike.label}
            {bike.paint && <span className="block text-sm font-normal text-dim">{s.bike.paint}: {bike.paint}</span>}
          </p>
          <Link href={`/bike/${bike.configId}`} className="btn btn-primary">{s.bike.shop}</Link>
          <form action={removeBike}><button className="btn btn-quiet">{s.bike.remove}</button></form>
        </div>
      ) : (
        <p className="mb-4 text-dim">{anyBike ? s.bike.anyNote : s.bike.garageEmpty}</p>
      )}
      <section className="card p-4">
        <h2 className="h2 mb-3">{bike ? s.bike.change : s.picker.title}</h2>
        <BikePicker key={saved?.configId ?? "none"} models={pickerModels()} idPrefix="garage" initial={saved ?? undefined} />
      </section>
      {!anyBike && (
        <form action={removeBike} className="mt-4">
          <button className="btn btn-quiet w-full">{s.bike.shopWithout}</button>
          <p className="mt-2 text-sm text-dim">{s.bike.shopWithoutNote}</p>
        </form>
      )}
    </div>
  );
}
