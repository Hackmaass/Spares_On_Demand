import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";

type Props = { params: Promise<{ slug: string }> };

const { pages } = s.policies;
const titleOf = (slug: string) => (Object.hasOwn(pages, slug) ? pages[slug as keyof typeof pages] : undefined);

// not indexed while the pages are placeholders; when the real text is in, drop PRIVATE and add them to sitemapPaths()
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: titleOf((await params).slug) ?? s.notFound.title, ...PRIVATE };
}

export default async function Policy({ params }: Props) {
  const title = titleOf((await params).slug);
  if (!title) notFound();
  return (
    <div className="shell">
      <Crumbs items={[{ label: title }]} />
      <h1 className="h1">{title}</h1>
      <p className="mt-3 max-w-prose">{s.policies.soon}</p>
      <ul className="mt-2">
        <li><a href={s.footer.phoneHref} className="flex min-h-12 w-fit items-center text-accent-strong underline underline-offset-4">{s.footer.phone}</a></li>
        <li><a href={`mailto:${s.footer.email}`} className="flex min-h-12 w-fit items-center text-accent-strong underline underline-offset-4">{s.footer.email}</a></li>
      </ul>
    </div>
  );
}
