import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PixelIcon } from "@/components/pixel-icon";
import { s } from "@/lib/strings";
import { GT650 } from "@/server/bike";
import { CATEGORIES, figureById } from "@/server/catalog";

export const metadata: Metadata = { title: s.diagrams.title };

export default async function Diagrams({ params }: { params: Promise<{ configId: string }> }) {
  if ((await params).configId !== GT650.id) notFound();
  return (
    <div className="shell pt-6">
      <h1 className="h1">{s.diagrams.title}</h1>
      <p className="mt-2 text-dim">{s.diagrams.body}</p>
      <div className="mt-6 gap-8 md:columns-2 lg:columns-3">
        {CATEGORIES.map((c) => (
          <section key={c.id} className="mb-6 break-inside-avoid">
            <h2 className="flex items-center gap-2 border-b-2 border-line pb-2 text-lg font-bold">
              <PixelIcon name={c.id} size={24} className="text-cyan" />
              {c.name}
            </h2>
            <ul>
              {c.figures.map((id) => {
                const figure = figureById(id)!;
                return (
                  <li key={id}>
                    <Link href={`/bike/${GT650.id}/diagrams/${id}`} className="flex min-h-12 items-center justify-between gap-3 hover:text-cyan">
                      <span>{figure.title}</span>
                      <span className="shrink-0 text-sm text-dim">{s.diagrams.rows(figure.items.length)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
