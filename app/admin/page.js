import Link from "next/link";
import { ArrowRight, Package, TrendingUp, Wallet, Zap } from "lucide-react";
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

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const totalOrders = counts.reduce((sum, c) => sum + c._count._all, 0);

  return (
    <div className="space-y-4">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total orders"
          value={totalOrders}
          icon={Package}
          tone="bg-white/10 text-orange-200"
        />
        <StatCard
          label="Revenue"
          value={formatPrice(totalRevenue._sum.total ?? 0)}
          subtle="excluding cancelled"
          icon={Wallet}
          tone="bg-white/10 text-emerald-200"
        />
        <StatCard
          label="Pending"
          value={countMap.PENDING ?? 0}
          icon={Zap}
          tone="bg-white/10 text-amber-200"
        />
        <StatCard
          label="Shipped"
          value={countMap.SHIPPED ?? 0}
          icon={TrendingUp}
          tone="bg-white/10 text-indigo-200"
        />
      </section>

      <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-300">Pipeline</p>
        <h2 className="mt-1 text-base font-semibold text-white">Orders by status</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUSES.map((status) => (
            <Link
              key={status}
              href={`/admin/orders?status=${status}`}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition hover:-translate-y-0.5 ${STATUS_STYLES[status]}`}
            >
              {status}
              <span className="rounded-full bg-black/20 px-1.5 text-[10px]">
                {countMap[status] ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-white/10 bg-white/5 shadow-sm">
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">Activity</p>
            <h2 className="mt-1 text-base font-semibold text-white">Recent orders</h2>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-sm font-semibold text-orange-300 hover:text-orange-200"
          >
            View all
            <ArrowRight size={14} />
          </Link>
        </header>
        {recent.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-400">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Placed</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recent.map((order) => (
                  <tr key={order.id} className="transition hover:bg-white/5">
                    <td className="px-6 py-3 font-mono font-semibold text-white">
                      {order.orderNumber}
                    </td>
                    <td className="px-6 py-3 text-slate-300">{order.guestEmail}</td>
                    <td className="px-6 py-3 font-semibold text-white">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-400">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3 text-right">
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
      </section>
    </div>
  );
}

function StatCard({ label, value, subtle, icon: Icon, tone }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-sm transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
        <Icon size={18} />
      </div>
      <p className="mt-4 text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-100">{label}</p>
      {subtle && <p className="mt-1 text-xs text-slate-500">{subtle}</p>}
    </div>
  );
}
