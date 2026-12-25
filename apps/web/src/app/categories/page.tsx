import type { Metadata } from "next";
import { CategoryGrid } from "@/components/category-grid";
import { Crumbs } from "@/components/crumbs";
import { savedBike } from "@/lib/session";
import { s } from "@/lib/strings";
import { ACCESSORIES, ACCESSORY_CATEGORY } from "@/server/accessories";
import { CATEGORIES, partsInCategory } from "@/server/catalog";

export const metadata: Metadata = { title: s.seo.categoriesTitle, description: s.seo.categories };

export default async function Categories() {
  const configId = (await savedBike())?.configId;
  const items = CATEGORIES.map((c) => ({ c, count: c.id === ACCESSORY_CATEGORY ? ACCESSORIES.length : partsInCategory(c.id, configId).length }))
    .filter((x) => x.count > 0)
    .map(({ c, count }) => ({ id: c.id, name: c.name, href: `/c/${c.id}`, note: c.id === ACCESSORY_CATEGORY ? s.accessories.products(count) : s.homePage.parts(count) }));
  return (
    <div className="shell">
      <Crumbs items={[{ label: s.nav.categories }]} />
      <h1 className="h1 mb-4">{s.homePage.categories}</h1>
      <CategoryGrid items={items} />
    </div>
  );
}
