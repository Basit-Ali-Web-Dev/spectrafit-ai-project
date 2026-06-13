import Link from "next/link";
import { Package } from "lucide-react";
import { auth } from "@/auth";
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
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <Package size={36} className="mx-auto mb-3 text-slate-400" />
        <h2 className="text-lg font-bold text-slate-900">No orders yet</h2>
        <p className="mt-1 text-sm text-slate-500">
          When you place an order, it&apos;ll show up here.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-orange-600"
        >
          Browse frames
        </Link>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3">Order</th>
            <th className="px-5 py-3">Date</th>
            <th className="px-5 py-3">Items</th>
            <th className="px-5 py-3">Total</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((order) => (
            <tr key={order.id} className="transition hover:bg-slate-50">
              <td className="px-5 py-4 font-mono font-semibold text-slate-900">
                {order.orderNumber}
              </td>
              <td className="px-5 py-4 text-slate-600">
                {new Date(order.createdAt).toLocaleDateString()}
              </td>
              <td className="px-5 py-4 text-slate-600">{order.itemCount}</td>
              <td className="px-5 py-4 font-semibold text-slate-900">
                {formatPrice(order.total)}
              </td>
              <td className="px-5 py-4">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
                    STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-700"
                  }`}
                >
                  {order.status}
                </span>
              </td>
              <td className="px-5 py-4 text-right">
                <Link
                  href={`/account/orders/${order.orderNumber}`}
                  className="font-semibold text-orange-600 hover:underline"
                >
                  View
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
