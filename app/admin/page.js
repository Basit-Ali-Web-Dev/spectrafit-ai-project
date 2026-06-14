import Link from "next/link";
import { ArrowUpRight, Package, Users, Wallet, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";
import SalesTrendChart from "@/components/SalesTrendChart";
import StatusDonut from "@/components/StatusDonut";
import FrameThumbnail from "@/components/FrameThumbnail";

export const dynamic = "force-dynamic";

const STATUS_STYLES = {
  PENDING: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
  CONFIRMED: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
  SHIPPED: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30",
  DELIVERED: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
  CANCELLED: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30",
};

const DONUT_COLORS = {
  PENDING: "#f59e0b",
  CONFIRMED: "#3b82f6",
  SHIPPED: "#6366f1",
  DELIVERED: "#10b981",
  CANCELLED: "#f43f5e",
};

function dayKey(d) {
  return d.toISOString().slice(0, 10);
}

function shortDayLabel(d) {
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function fullDayLabel(d) {
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default async function AdminDashboardPage() {
  // Build the last 14 days bucket map (oldest → newest).
  const now = new Date();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push(d);
  }
  const since = days[0];

  const [statusCounts, revenueAgg, customerCount, recentForTrend, recent, topItems] =
    await Promise.all([
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.order.findMany({
        where: {
          createdAt: { gte: since },
          status: { not: "CANCELLED" },
        },
        select: { total: true, createdAt: true },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          guestEmail: true,
          createdAt: true,
        },
      }),
      prisma.orderItem.groupBy({
        by: ["productId", "productName", "productImage"],
        _sum: { quantity: true, subtotal: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

  const statusMap = Object.fromEntries(
    statusCounts.map((c) => [c.status, c._count._all])
  );
  const totalOrders = statusCounts.reduce((sum, c) => sum + c._count._all, 0);

  // Look up glbSrc for the top-products list so admin-created 3D products
  // render the same way as the seeded TRY_ON_FRAMES entries.
  const topProductRows = topItems.length
    ? await prisma.product.findMany({
        where: { slug: { in: topItems.map((it) => it.productId) } },
        select: { slug: true, glbSrc: true },
      })
    : [];
  const topGlbBySlug = Object.fromEntries(
    topProductRows.map((r) => [r.slug, r.glbSrc])
  );

  // Sales trend by day
  const dayTotals = Object.fromEntries(days.map((d) => [dayKey(d), 0]));
  for (const o of recentForTrend) {
    const key = dayKey(o.createdAt);
    if (key in dayTotals) dayTotals[key] += o.total;
  }
  const trendPoints = days.map((d) => ({
    shortLabel: shortDayLabel(d),
    fullLabel: fullDayLabel(d),
    value: dayTotals[dayKey(d)],
  }));

  const donutSlices = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]
    .map((s) => ({ label: s, value: statusMap[s] ?? 0, color: DONUT_COLORS[s] }))
    .filter((s) => s.value > 0);

  const revenue = revenueAgg._sum.total ?? 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
        <p className="text-sm text-slate-500">
          {new Date().toLocaleDateString(undefined, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </header>

      {/* Stat cards — compact, colorful */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatPrice(revenue)}
          icon={Wallet}
          gradient="from-emerald-500/20 via-emerald-500/5 to-transparent"
          ring="ring-emerald-400/20"
          iconClass="bg-emerald-500/20 text-emerald-300"
        />
        <StatCard
          label="Orders"
          value={totalOrders}
          icon={Package}
          gradient="from-orange-500/20 via-orange-500/5 to-transparent"
          ring="ring-orange-400/20"
          iconClass="bg-orange-500/20 text-orange-300"
        />
        <StatCard
          label="Pending"
          value={statusMap.PENDING ?? 0}
          icon={Zap}
          gradient="from-amber-500/20 via-amber-500/5 to-transparent"
          ring="ring-amber-400/20"
          iconClass="bg-amber-500/20 text-amber-300"
        />
        <StatCard
          label="Customers"
          value={customerCount}
          icon={Users}
          gradient="from-violet-500/20 via-violet-500/5 to-transparent"
          ring="ring-violet-400/20"
          iconClass="bg-violet-500/20 text-violet-300"
        />
      </section>

      {/* Trend + Donut */}
      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Panel title="Sales trend" subtitle="Last 14 days">
          <div className="h-52 w-full">
            <SalesTrendChart points={trendPoints} accent="orange" />
          </div>
        </Panel>

        <Panel title="Status mix">
          <StatusDonut slices={donutSlices} />
        </Panel>
      </section>

      {/* Top products + Recent orders */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Panel title="Top products" right={
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-orange-300 hover:text-orange-200">
            All orders <ArrowUpRight size={12} />
          </Link>
        }>
          {topItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No items sold yet.</p>
          ) : (
            <ul className="space-y-3">
              {topItems.map((it, i) => (
                <li
                  key={it.productId}
                  className="flex items-center gap-4 rounded-lg border border-white/5 bg-white/5 p-3 transition hover:bg-white/10"
                >
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-slate-300">
                    {i + 1}
                  </div>
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/10">
                    <FrameThumbnail
                      productId={it.productId}
                      glbSrc={topGlbBySlug[it.productId]}
                      imageFallback={it.productImage}
                      alt={it.productName}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{it.productName}</p>
                    <p className="text-xs text-slate-400">
                      {it._sum.quantity} sold · {formatPrice(it._sum.subtotal ?? 0)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent orders" right={
          <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-orange-300 hover:text-orange-200">
            View all <ArrowUpRight size={12} />
          </Link>
        }>
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/orders/${o.orderNumber}`}
                      className="font-mono text-sm font-semibold text-white hover:text-orange-300"
                    >
                      {o.orderNumber}
                    </Link>
                    <p className="truncate text-xs text-slate-500">{o.guestEmail}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLES[o.status]}`}>
                    {o.status}
                  </span>
                  <p className="shrink-0 text-sm font-semibold text-white">
                    {formatPrice(o.total)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </section>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, gradient, ring, iconClass }) {
  return (
    <div className={`relative overflow-hidden rounded-xl border border-white/5 bg-slate-900/60 p-4 shadow-sm ring-1 ${ring}`}>
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${gradient}`} />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-white">{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconClass}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function Panel({ title, subtitle, right, children }) {
  return (
    <section className="rounded-xl border border-white/5 bg-slate-900/60 p-5 shadow-sm">
      <header className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-300">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}
