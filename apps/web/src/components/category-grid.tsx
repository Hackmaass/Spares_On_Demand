import Link from "@/components/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { s } from "@/lib/strings";
import { ACCESSORIES, ACCESSORY_CATEGORY } from "@/server/accessories";
import { MAKES } from "@/server/accessories/list";
import type { CategoryId } from "@/server/catalog";
import { CategoryIcon } from "./icons";

// four different kinds of product, all studio cut-outs, so they sit on the tile without a frame
const SHOWN = ["red-rooster-atlas", "rlz-carbon-interceptor-650-fuel-tank-cover", "pro-spec-easy-clutch", "red-rooster-header-pipe-650"]
  .flatMap((id) => ACCESSORIES.find((a) => a.id === id)?.image ?? []);

/** The one category with real product pictures gets a full-width tile, which also closes the grid's last row at every width. */
function AccessoriesTile({ name, href, note }: { name: string; href: string; note?: string }) {
  return (
    <Link href={href} className="card flex items-center gap-4 overflow-hidden p-4 max-sm:flex-wrap sm:gap-6 sm:px-6">
      <span className="min-w-0 flex-1 basis-56">
        <span className="flex items-center gap-1 text-lg font-extrabold [font-stretch:108%]">{name}<ChevronRight aria-hidden="true" className="size-5 shrink-0 text-accent" /></span>
        <span className="block text-sm text-dim">{s.accessories.teaser(MAKES.length)}{note && `. ${note}`}</span>
      </span>
      <span className="flex items-center gap-4 sm:gap-8">
        {SHOWN.map((p, i) => <Image key={p.src} src={p.src} alt="" width={p.width} height={p.height} sizes="8rem" className={`h-14 w-auto max-w-32 object-contain sm:h-20 ${i > 2 ? "hidden lg:block" : ""}`} />)}
      </span>
    </Link>
  );
}

/** Boodmo's category tiles: icon above the name. */
export function CategoryGrid({ items }: { items: { id: CategoryId; name: string; href: string; note?: string }[] }) {
  return (
    <ul className="rise grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6 lg:gap-3">
      {items.map((c) => c.id === ACCESSORY_CATEGORY ? (
        <li key={c.id} data-name={c.name.toLowerCase()} className="col-span-full min-w-0"><AccessoriesTile {...c} /></li>
      ) : (
        <li key={c.id} data-name={c.name.toLowerCase()} className="min-w-0">
          <Link href={c.href} className="card flex h-full min-h-28 flex-col items-center justify-center gap-2 px-2 py-3 text-center">
            <CategoryIcon id={c.id} className="size-10 text-accent" />
            <span className="text-sm leading-tight font-semibold">{c.name}</span>
            {c.note && <span className="text-xs text-dim">{c.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
