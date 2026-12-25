import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/crumbs";
import { Listing, type ListQuery } from "@/components/listing";
import { noBikeChosen, savedBike } from "@/lib/session";
import { PRIVATE } from "@/lib/seo";
import { s } from "@/lib/strings";
import { AccessoryBrowse } from "@/features/accessories/accessory-list";
import { ACCESSORY_CATEGORY, TYPES } from "@/server/accessories";
import { readFilter } from "@/server/accessories/list";
import { bikeContext, describeBike } from "@/server/bike";
import { categoryById, partsInCategory } from "@/server/catalog";

type Props = { params: Promise<{ category: string }>; searchParams: Promise<ListQuery> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = categoryById((await params).category);
  if (category?.id === ACCESSORY_CATEGORY) {
    const query = await searchParams;
    const { type, make, model } = readFilter(query);
    const name = TYPES.find((t) => t.id === type)?.name ?? category.name;
    // a type's list and each of its further pages are pages of their own; the layout's canonical would drop the query and fold them into one
    const own = new URLSearchParams({ ...(type && { type }), ...(type && /^([2-9]|[1-9]\d+)$/.test(query.page ?? "") && { page: query.page! }) });
    // every make and model would be its own near-copy of the same list, so only the plain and by-type lists are indexed
    return {
      title: s.seo.accessoriesTitle(name),
      description: s.seo.accessories(name),
      ...(make || model ? PRIVATE : { alternates: { canonical: `/c/${category.id}${own.size ? `?${own}` : ""}` } }),
    };
  }
  return category ? { title: s.seo.categoryTitle(category.name), description: s.seo.category(category.name) } : { title: s.notFound.title };
}

export default async function Category({ params, searchParams }: Props) {
  const category = categoryById((await params).category);
  if (!category) notFound();
  if (category.id === ACCESSORY_CATEGORY) {
    const query = await searchParams;
    const filter = readFilter(query);
    const type = TYPES.find((t) => t.id === filter.type)?.name;
    const bike = [filter.make, filter.model].filter(Boolean).join(" ");
    const title = type || bike ? s.accessories.title(type, bike) : category.name;
    return (
      <div className="shell">
        <Crumbs items={[{ label: s.nav.categories, href: "/categories" }, ...(title === category.name ? [] : [{ label: category.name, href: `/c/${category.id}` }]), { label: title }]} />
        <h1 className="h1 mb-3">{title}</h1>
        <AccessoryBrowse filter={filter} page={query.page} />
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
