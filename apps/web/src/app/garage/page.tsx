import type { Metadata } from "next";
import Link from "next/link";
import { removeBike, saveBike } from "@/app/actions";
import { PaintChoices } from "@/components/fit";
import { PixelIcon } from "@/components/pixel-icon";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { colourName, GT650 } from "@/server/bike";

export const metadata: Metadata = { title: s.bike.garageTitle };

export default async function Garage() {
  const bike = await savedBike();
  return (
    <div className="shell max-w-3xl pt-6">
      <h1 className="h1">{s.bike.garageTitle}</h1>
      {bike ? (
        <div className="frame frame-hot mt-4 flex flex-wrap items-center gap-4 px-3 py-2">
          <PixelIcon name="bike" size={48} className="text-gold" />
          <p className="min-w-0 flex-1 text-lg font-semibold">
            {bike.colourId ? s.bike.garageSaved(colourName(bike.colourId)) : s.bike.garageNoPaint}
          </p>
          <Link href={`/bike/${GT650.id}`} className="btn btn-gold">{s.nav.parts}</Link>
          <form action={removeBike}><button className="btn btn-quiet">{s.bike.remove}</button></form>
        </div>
      ) : (
        <p className="mt-3 text-dim">{s.bike.garageEmpty}</p>
      )}
      <div className="mt-6">
        <PaintChoices selected={bike?.colourId} label={s.bike.paint} />
        <p className="mt-2 text-sm text-dim">{s.bike.paintNote}</p>
        <form action={saveBike} className="mt-3"><button className="btn btn-quiet">{s.bike.notSure}</button></form>
      </div>
      <p className="mt-8 text-sm text-dim">{s.bike.onlyOne}</p>
    </div>
  );
}
