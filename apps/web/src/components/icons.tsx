import { Armchair, Bike, Cog, Disc3, Fuel, Lightbulb, LifeBuoy, MoveVertical, Package, Settings2, SlidersHorizontal, Waves, Wind, type LucideIcon } from "lucide-react";
import type { CategoryId } from "@/server/catalog/categories";

const CATEGORY: Record<CategoryId, LucideIcon> = {
  engine: Cog,
  "clutch-gearbox": Settings2,
  brakes: Disc3,
  electrical: Lightbulb,
  "fuel-air": Wind,
  tank: Fuel,
  exhaust: Waves,
  wheels: LifeBuoy,
  suspension: MoveVertical,
  controls: SlidersHorizontal,
  body: Armchair,
  accessories: Package,
};

export function CategoryIcon({ id, className }: { id: CategoryId | undefined; className?: string }) {
  const Icon = (id && CATEGORY[id]) || Bike;
  return <Icon aria-hidden="true" className={className} strokeWidth={1.5} />;
}
