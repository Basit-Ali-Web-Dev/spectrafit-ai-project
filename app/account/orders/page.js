import Link from "next/link";
import { Package } from "lucide-react";
import { auth } from "@/auth";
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

export default async function MyOrdersPage() {
  const session = await auth();
  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      itemCount: true,
      createdAt: true,
    },
  });

  if (orders.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-white/15 bg-white/5 p-12 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-white/10 text-orange-200">
          <Package size={24} />
        </div>
        <h2 className="text-lg font-semibold tracking-tight text-white">No orders yet</h2>
        <p className="mt-1 text-sm text-slate-400">
          When you place an order, it&apos;ll show up here.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98]"
        >
          Browse frames
        </Link>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-lg border border-white/10 bg-white/5 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-white/5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            <tr>
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Items</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.map((order) => (
              <tr key={order.id} className="transition hover:bg-white/5">
                <td className="px-5 py-4 font-mono font-semibold text-white">
                  {order.orderNumber}
                </td>
                <td className="px-5 py-4 text-slate-400">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td className="px-5 py-4 text-slate-300">{order.itemCount}</td>
                <td className="px-5 py-4 font-semibold text-white">
                  {formatPrice(order.total)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                      STATUS_STYLES[order.status] ?? "bg-slate-700/40 text-slate-300"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <Link
                    href={`/account/orders/${order.orderNumber}`}
                    className="font-semibold text-orange-300 hover:text-orange-200"
                  >
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
