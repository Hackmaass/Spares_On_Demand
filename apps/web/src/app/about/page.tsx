import { Camera, Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { INDEXABLE, PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { ABOUT_PHOTOS, ABOUT_READY, type AboutPhoto } from "@/server/about";

// until every photo slot is filled this page stays out of search results
export const metadata: Metadata = { title: s.about.title, description: s.about.description, ...(ABOUT_READY ? {} : PRIVATE) };

/** A photo with its black part-label tag, or a plain placeholder that says which shot goes here. */
function Tile({ photo, className = "", priority = false, framed = true, sizes }: { photo: AboutPhoto; className?: string; priority?: boolean; framed?: boolean; sizes: string }) {
  return (
    <figure className={`relative overflow-hidden bg-ground ${framed ? "rounded-card border border-line" : ""} ${className}`}>
      {photo.src ? (
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="absolute inset-0 grid content-center justify-items-center gap-1 p-4 pb-12 text-center text-dim">
          <Camera aria-hidden="true" className="size-10" strokeWidth={1.5} />
          <p className="font-semibold">{s.about.soon}</p>
          {/* the brief for the owner: shown only outside production, so the public never reads it */}
          {!INDEXABLE && <p className="max-w-64 text-sm text-balance">{photo.ask}</p>}
        </div>
      )}
      <figcaption className="absolute bottom-0 left-0 bg-bar px-3 py-1.5 text-[0.8125rem] font-extrabold tracking-wider text-white uppercase [font-stretch:108%]">{photo.tag}</figcaption>
    </figure>
  );
}

// WhatsApp uses the number orders go to, as in actions.ts
const WHATSAPP = process.env.ORDER_WHATSAPP || s.footer.whatsapp;
const CONTACTS = [
  { Icon: Phone, label: s.about.callLabel, value: s.footer.phone, href: s.footer.phoneHref, external: false },
  { Icon: MessageCircle, label: s.about.whatsappLabel, value: s.about.whatsappValue, href: `https://wa.me/${WHATSAPP}`, external: true },
  { Icon: Mail, label: s.about.emailLabel, value: s.footer.email, href: `mailto:${s.footer.email}`, external: false },
];

export default function About() {
  const [front, ...work] = ABOUT_PHOTOS;
  // one large tile, two small, one wide: a still mosaic, four columns from tablet up
  const layout = ["col-span-2 aspect-[4/3] md:row-span-2 md:aspect-auto", "aspect-square", "aspect-square", "col-span-2 aspect-[2/1]"];
  return (
    <>
      <section className="hero">
        <div className="shell grid gap-8 lg:grid-cols-[1fr_26rem] lg:items-center lg:gap-14">
          <div>
            <h1 className="display">{s.about.h1}</h1>
            <p className="mt-4 max-w-md text-lg">{s.about.lead}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" popoverTarget="bike-sheet" className="btn border-white bg-white text-ink">{s.about.pick}</button>
              <a href={s.footer.phoneHref} className="btn border-white text-white"><Phone aria-hidden="true" className="size-5" />{s.about.call}</a>
            </div>
          </div>
          <div className="hero-card p-2">
            <Tile photo={front} priority framed={false} sizes="(min-width: 1024px) 416px, 100vw" className="aspect-[4/3]" />
          </div>
        </div>
      </section>

      <div className="shell">
        <section className="pt-8 md:pt-6" aria-labelledby="photos">
          <h2 id="photos" className="h2 mb-3">{s.about.photos}</h2>
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            {work.map((photo, i) => (
              <li key={photo.id} className={`flex ${layout[i]}`}>
                <Tile photo={photo} sizes="(min-width: 768px) 50vw, 100vw" className="min-h-0 w-full flex-1" />
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-10" aria-labelledby="how">
          <h2 id="how" className="h2 mb-3">{s.about.how}</h2>
          <ol className="card grid gap-px overflow-hidden bg-line md:grid-cols-3">
            {s.about.steps.map(([title, body], i) => (
              <li key={title} className="bg-surface p-5">
                <span aria-hidden="true" className="text-3xl font-extrabold text-accent italic [font-stretch:112%]">{i + 1}</span>
                <h3 className="mt-1 text-lg font-extrabold [font-stretch:108%]">{title}</h3>
                <p className="mt-1 text-dim">{body}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* the page ends on the black band, like the home page: weight, then straight into the footer */}
      <section className="on-bar slant-top mt-10 -mb-12 bg-bar text-white">
        <div className="shell grid gap-8 pt-16 pb-12 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-14">
          <div>
            <h2 className="h2">{s.about.talk}</h2>
            <p className="mt-2 max-w-sm text-bar-dim">{s.about.talkLead}</p>
          </div>
          <ul className="grid gap-2">
            {CONTACTS.map(({ Icon, label, value, href, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex min-h-16 items-center gap-4 rounded-card border border-white/40 px-4 hover:border-accent hover:bg-accent"
                >
                  <Icon aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.75} />
                  <span className="min-w-0">
                    <span className="block text-sm text-bar-dim group-hover:text-white">{label}</span>
                    <span className="block text-lg font-bold [overflow-wrap:anywhere]">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
