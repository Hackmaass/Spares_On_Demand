import Link from "@/components/link";
import { s } from "@/lib/strings";
import { requireAdmin } from "@/lib/user";
import { formatIST } from "@/lib/time";
import { ORDER_STATUSES } from "@/server/orders";
import { listOrders } from "@/server/orders/store";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  // not only the layout: Next skips a layout the client claims to have already loaded
  await requireAdmin();
  const { status } = await searchParams;
  const filter = ORDER_STATUSES.find((st) => st === status);
  // waiting orders first, then newest (the list is already newest first and sort is stable)
  const orders = (await listOrders(filter)).sort((a, b) => Number(b.status === "new") - Number(a.status === "new"));
  const chip = "inline-flex min-h-12 items-center rounded-card border border-edge px-4 font-semibold aria-[current=true]:border-accent aria-[current=true]:bg-accent-tint aria-[current=true]:text-accent-strong";
  return (
    <div className="shell max-w-3xl pt-4">
      <h1 className="h1 mb-3">{s.admin.title}</h1>
      <nav aria-label={s.admin.title} className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/orders" aria-current={!filter} className={chip}>{s.admin.all}</Link>
        {ORDER_STATUSES.map((st) => <Link key={st} href={`/admin/orders?status=${st}`} aria-current={filter === st} className={chip}>{s.account.status[st]}</Link>)}
      </nav>
      {!orders.length ? (
        <p className="text-dim">{s.admin.empty}</p>
      ) : (
        <ul className="card row-list">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.id}`} className={`block p-4 hover:bg-ground ${o.status === "new" ? "border-l-4 border-accent" : ""}`}>
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="partno font-semibold">{o.number}</span>
                  <span className="font-semibold">{s.account.status[o.status]}</span>
                </span>
                <span className="block break-words">{o.name} · {o.count} {o.count === 1 ? "part" : "parts"}</span>
                <span className="block text-sm text-dim">{o.bike ? `${o.bike} · ` : ""}{formatIST(o.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
