import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";

export const dynamic = "force-dynamic";

const STATUS_STYLES = {
  PENDING: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
  CONFIRMED: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
  SHIPPED: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30",
  DELIVERED: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
  CANCELLED: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30",
};

const STATUSES = ["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function AdminOrdersPage({ searchParams }) {
  const sp = await searchParams;
  const status = sp?.status?.toUpperCase();
  const q = sp?.q?.trim();

  const where = {};
  if (status && status !== "ALL" && STATUSES.includes(status)) {
    where.status = status;
  }
  if (q) {
    where.OR = [
      { orderNumber: { contains: q } },
      { guestEmail: { contains: q.toLowerCase() } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      itemCount: true,
      guestEmail: true,
      guestPhone: true,
      userId: true,
      createdAt: true,
    },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <header className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-sm">
        <form action="/admin/orders" method="get" className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              name="q"
              defaultValue={q || ""}
              placeholder="Search by order # or email"
              className="block w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:bg-white/10 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <select
            name="status"
            defaultValue={status || "ALL"}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white outline-none transition focus:border-orange-500/60"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-slate-900">{s}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98]"
          >
            Filter
          </button>
          {(q || (status && status !== "ALL")) && (
            <Link
              href="/admin/orders"
              className="rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
            >
              Clear
            </Link>
          )}
        </form>
      </header>

      <section className="overflow-hidden rounded-lg border border-white/10 bg-white/5 shadow-sm">
        {orders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-400">
            No orders match these filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Placed</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-white/5">
                    <td className="px-5 py-3 font-mono font-semibold text-white">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-slate-200">{order.guestEmail}</div>
                      <div className="text-xs text-slate-500">{order.guestPhone}</div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${
                          order.userId
                            ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30"
                            : "bg-white/10 text-slate-300 ring-1 ring-white/10"
                        }`}
                      >
                        {order.userId ? "User" : "Guest"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-300">{order.itemCount}</td>
                    <td className="px-5 py-3 font-semibold text-white">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order.orderNumber}`}
                        className="font-semibold text-orange-300 hover:text-orange-200"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <footer className="border-t border-white/10 bg-white/5 px-5 py-2 text-xs text-slate-500">
          Showing {orders.length} order{orders.length !== 1 ? "s" : ""} (max 100)
        </footer>
      </section>
    </div>
  );
}
