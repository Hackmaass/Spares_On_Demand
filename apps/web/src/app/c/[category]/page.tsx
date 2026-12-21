import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { Listing, type ListQuery } from "@/components/listing";
import { noBikeChosen, savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { AccessoryList } from "@/features/accessories/accessory-list";
import { ACCESSORY_CATEGORY } from "@/server/accessories";
import { bikeContext, describeBike } from "@/server/bike";
import { categoryById, partsInCategory } from "@/server/catalog";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<ListQuery> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = categoryById((await params).category);
  return category ? { title: category.name, description: s.seo.category(category.name) } : { title: s.notFound.title };
}

export default async function Category({ params, searchParams }: Props) {
  const category = categoryById((await params).category);
  if (!category) notFound();
  if (category.id === ACCESSORY_CATEGORY) {
    return (
      <div className="shell">
        <Crumbs items={[{ label: s.nav.categories, href: "/categories" }, { label: category.name }]} />
        <h1 className="h1 mb-3">{category.name}</h1>
        <AccessoryList />
      </div>
    );
  }
  const query = await searchParams;
  const saved = await savedBike();
  const bike = describeBike(saved);
  // with a bike: that bike's own sections in this category, so a part filed elsewhere on another bike stays out
  const parts = partsInCategory(category.id, bike && query.all !== "1" ? bike.configId : undefined);
  return (
    <div className="shell">
      <Crumbs items={[{ label: s.nav.categories, href: "/categories" }, { label: category.name }]} />
      <h1 className="h1 mb-3">{bike ? `${category.name}: ${bike.label}` : category.name}</h1>
      <Listing parts={parts} bike={bikeContext(saved)} query={query} path={`/c/${category.id}`} categoryId={category.id} grouped bikeLabel={bike?.label} anyBike={await noBikeChosen()} />
    </div>
  );
}
