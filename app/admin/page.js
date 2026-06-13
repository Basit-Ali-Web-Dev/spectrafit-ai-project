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

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function AdminDashboardPage() {
  const [counts, recent, totalRevenue] = await Promise.all([
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        guestEmail: true,
        createdAt: true,
      },
    }),
    prisma.order.aggregate({
      where: { status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
  ]);

  const countMap = Object.fromEntries(
    counts.map((c) => [c.status, c._count._all])
  );
  const totalOrders = counts.reduce((sum, c) => sum + c._count._all, 0);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total orders" value={totalOrders} />
        <StatCard
          label="Total revenue"
          value={formatPrice(totalRevenue._sum.total ?? 0)}
          subtle="excluding cancelled"
        />
        <StatCard label="Pending" value={countMap.PENDING ?? 0} accent="amber" />
        <StatCard label="Shipped" value={countMap.SHIPPED ?? 0} accent="indigo" />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Orders by status</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <Link
              key={status}
              href={`/admin/orders?status=${status}`}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide ${
                STATUS_STYLES[status]
              }`}
            >
              {status}
              <span className="rounded-full bg-white/60 px-1.5 text-[10px]">
                {countMap[status] ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm font-semibold text-orange-600 hover:underline">
            View all →
          </Link>
        </header>
        {recent.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">No orders yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Placed</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent.map((order) => (
                <tr key={order.id} className="transition hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono font-semibold text-slate-900">
                    {order.orderNumber}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{order.guestEmail}</td>
                  <td className="px-6 py-3 font-semibold text-slate-900">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-6 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                        STATUS_STYLES[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3 text-right">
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
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, subtle, accent }) {
  const accentStyles = {
    amber: "border-amber-200 bg-amber-50",
    indigo: "border-indigo-200 bg-indigo-50",
  };
  return (
    <div
      className={`rounded-2xl border p-5 shadow-sm ${
        accent ? accentStyles[accent] : "border-slate-200 bg-white"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {subtle && <p className="mt-1 text-xs text-slate-500">{subtle}</p>}
    </div>
  );
}
