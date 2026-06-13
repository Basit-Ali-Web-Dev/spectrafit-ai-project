import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";

export const dynamic = "force-dynamic";

const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-rose-100 text-rose-800",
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
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <form action="/admin/orders" method="get" className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder="Search by order # or email"
            className="min-w-[240px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
          />
          <select
            name="status"
            defaultValue={status || "ALL"}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-orange-500"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Filter
          </button>
          {(q || (status && status !== "ALL")) && (
            <Link
              href="/admin/orders"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Clear
            </Link>
          )}
        </form>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {orders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            No orders match these filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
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
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="transition hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                    {order.orderNumber}
                  </td>
                  <td className="px-5 py-3">
                    <div className="text-slate-900">{order.guestEmail}</div>
                    <div className="text-xs text-slate-500">{order.guestPhone}</div>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        order.userId ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {order.userId ? "User" : "Guest"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{order.itemCount}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                        STATUS_STYLES[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.orderNumber}`}
                      className="font-semibold text-orange-600 hover:underline"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
        <footer className="border-t border-slate-200 bg-slate-50 px-5 py-2 text-xs text-slate-500">
          Showing {orders.length} order{orders.length !== 1 ? "s" : ""} (max 100)
        </footer>
      </section>
    </div>
  );
}
