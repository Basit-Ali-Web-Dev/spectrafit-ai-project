import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import OrderDetailView from "@/components/OrderDetailView";
import AdminOrderStatusForm from "@/components/AdminOrderStatusForm";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });

  if (!order) notFound();

  return (
    <div className="space-y-4">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft size={16} />
        Back to orders
      </Link>

      <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
        <h2 className="text-sm font-bold uppercase tracking-wide text-violet-700">
          Admin controls
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">Customer</p>
            <p className="mt-1 text-sm text-slate-900">
              {order.user
                ? `${order.user.name} (${order.user.email})`
                : `${order.guestEmail} (guest)`}
            </p>
            <p className="text-sm text-slate-600">{order.guestPhone}</p>
          </div>
          <AdminOrderStatusForm orderNumber={order.orderNumber} status={order.status} />
        </div>
      </div>

      <OrderDetailView
        order={{
          ...order,
          shippingAddress: JSON.parse(order.shippingAddress),
          billingAddress: JSON.parse(order.billingAddress),
        }}
      />
    </div>
  );
}
