import { s } from "@/lib/strings";
import { ACCESSORIES, accessoryLabel, BRANDS, priceRequestUrl } from "@/server/accessories";

/** Performance accessories by brand. Fit is what each brand's catalogue states; no price, no brand pictures. */
export function AccessoryList() {
  const shop = process.env.ORDER_WHATSAPP || s.footer.whatsapp;
  return (
    <>
      <p className="mb-6 max-w-prose text-dim">{s.accessories.note}</p>
      {BRANDS.map((brand) => (
        <section key={brand.id} className="mb-8" aria-labelledby={`brand-${brand.id}`}>
          <h2 id={`brand-${brand.id}`} className="h2">{brand.name}</h2>
          <p className="mb-3 text-sm text-dim">{brand.kind}</p>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {ACCESSORIES.filter((a) => a.brandId === brand.id).map((a) => (
              <li key={a.id} className="card flex flex-col gap-2 p-3">
                <h3 className="text-lg font-extrabold break-words [font-stretch:108%]">{a.name}</h3>
                {a.kind && <p className="text-sm text-dim">{a.kind}</p>}
                {a.finishes && <p className="text-sm"><span className="font-semibold">{s.accessories.finishes}</span> {a.finishes.join(", ")}</p>}
                {a.fits.length === 0 ? (
                  <p className="text-sm">{s.accessories.noFits}</p>
                ) : a.fits.length > 6 ? (
                  <details className="text-sm">
                    <summary className="flex min-h-12 cursor-pointer items-center font-semibold">{s.accessories.listedFor} {s.accessories.bikes(a.fits.length)}</summary>
                    <ul className="row-list border-t border-line">{a.fits.map((f) => <li key={f} className="py-1.5 break-words">{f}</li>)}</ul>
                  </details>
                ) : (
                  <div className="text-sm">
                    <p className="font-semibold">{s.accessories.listedFor}</p>
                    <ul className="list-disc pl-5">{a.fits.map((f) => <li key={f} className="break-words">{f}</li>)}</ul>
                  </div>
                )}
                {a.details && <p className="text-sm text-dim">{a.details}</p>}
                <a href={priceRequestUrl(shop, a)} target="_blank" rel="noopener noreferrer" aria-label={`${s.accessories.askPrice}: ${accessoryLabel(a)}`} className="btn btn-outline mt-auto">{s.accessories.askPrice}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
