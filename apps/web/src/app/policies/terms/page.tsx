import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Crumbs } from "@/components/crumbs";
import { s } from "@/lib/strings";
import { terms as t } from "@/lib/terms";

const title = s.policies.pages.terms;

// no robots rule of its own: it is indexed like the rest of the site (layout.tsx), only in production
export const metadata: Metadata = { title, description: t.description };

const BUSINESS = [
  { label: t.business.name, value: t.legalName },
  { label: t.business.gstin, value: t.gstin },
  { label: t.business.website, value: s.footer.web },
  { label: t.business.phone, value: s.footer.phone, href: s.footer.phoneHref },
  { label: t.business.email, value: s.footer.email, href: `mailto:${s.footer.email}` },
];

export default function Terms() {
  const contents = (
    <ol>
      {t.sections.map(({ id, title: name }, i) => (
        <li key={id}>
          <a href={`#${id}`} className="flex min-h-12 items-center gap-2 hover:text-accent-strong hover:underline lg:min-h-8 lg:text-sm">
            <span className="w-6 shrink-0 text-dim">{i + 1}.</span>{name}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <div className="shell">
      <Crumbs items={[{ label: title }]} />
      <h1 className="h1">{title}</h1>
      <p className="mt-1 text-dim">{t.updatedLabel}: {t.updated}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_minmax(0,39rem)] lg:gap-10">
        {/* folded on phones, always open beside the text from laptop up (the footer's link lists work the same way) */}
        <details className="group card h-fit px-4 lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
            {t.contents}<ChevronDown aria-hidden="true" className="size-5 group-open:rotate-180" />
          </summary>
          <nav aria-label={t.contents} className="border-t border-line py-1">{contents}</nav>
        </details>
        <nav aria-label={t.contents} className="sticky top-[8.5rem] hidden h-fit max-h-[calc(100dvh-9.5rem)] overflow-y-auto lg:block">
          <p className="mb-1 font-bold">{t.contents}</p>
          {contents}
        </nav>

        <div className="min-w-0 space-y-6">
          <section className="card p-4 md:p-6" aria-labelledby="main-points">
            <h2 id="main-points" className="h2 mb-2">{t.keyTitle}</h2>
            <dl className="row-list">
              {t.key.map(([name, text]) => (
                <div key={name} className="py-3 last:pb-0 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="font-bold">{name}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="card space-y-10 p-4 md:p-6">
            {t.sections.map(({ id, title: name, clauses, link }, i) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`} className="h2">{i + 1}. {name}</h2>
                <ol className="mt-3 space-y-3">
                  {clauses.map((clause, j) => (
                    // the number is text, not a list marker, so it can be quoted and copied ("clause 7.6")
                    <li key={j} className="grid grid-cols-[2.75rem_minmax(0,1fr)]">
                      <span className="text-dim">{i + 1}.{j + 1}</span>
                      {typeof clause === "string" ? <p>{clause}</p> : (
                        <div>
                          <p>{clause.lead}</p>
                          <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-dim">
                            {clause.items.map((item) => <li key={item}>{item}</li>)}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
                {link && <Link href={link.href} className="link ml-11 inline-flex min-h-12 items-center">{link.label}</Link>}
              </section>
            ))}
          </div>

          <section className="card p-4 md:p-6" aria-labelledby="business">
            <h2 id="business" className="h2 mb-2">{t.businessTitle}</h2>
            <dl className="row-list">
              {BUSINESS.map(({ label, value, href }) => (
                <div key={label} className="grid min-h-12 items-center py-1 sm:grid-cols-[11rem_1fr] sm:gap-4">
                  <dt className="text-dim">{label}</dt>
                  <dd className="font-semibold [overflow-wrap:anywhere]">
                    {href ? <a href={href} className="link inline-flex min-h-12 items-center">{value}</a> : value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
