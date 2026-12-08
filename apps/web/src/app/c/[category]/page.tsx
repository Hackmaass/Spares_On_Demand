import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Listing, type ListQuery } from "@/components/listing";
import { PixelIcon } from "@/components/pixel-icon";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { bikeContext, GT650 } from "@/server/bike";
import { categoryById, figureById, partsInCategory } from "@/server/catalog";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<ListQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = categoryById((await params).category);
  return { title: category ? `${category.name}, ${GT650.model}` : s.notFound.title };
}

export default async function Category({ params, searchParams }: Props) {
  const category = categoryById((await params).category);
  if (!category) notFound();
  const bike = bikeContext(await savedBike());
  return (
    <div className="shell pt-4">
      <nav aria-label="Breadcrumb" className="text-sm text-dim">
        <Link href="/categories" className="link inline-flex min-h-12 items-center">{s.list.allCategories}</Link> / {category.name}
      </nav>
      <h1 className="h1 mb-2">{category.name}</h1>
      <h2 className="sr-only">{s.list.figures}</h2>
      <ul className="mb-2 flex gap-2 overflow-x-auto py-1">
        {category.figures.map((id) => (
          <li key={id} className="shrink-0">
            <Link href={`/bike/${GT650.id}/diagrams/${id}`} className="btn btn-ghost text-sm">
              <PixelIcon name="drawing" size={16} />
              {s.list.figure(figureById(id)!.title)}
            </Link>
          </li>
        ))}
      </ul>
      <Listing parts={partsInCategory(category.id)} bike={bike} query={await searchParams} path={`/c/${category.id}`} />
    </div>
  );
}
