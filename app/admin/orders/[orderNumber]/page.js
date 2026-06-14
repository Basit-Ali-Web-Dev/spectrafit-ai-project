import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Shield } from "lucide-react";
import { prisma } from "@/lib/prisma";
import OrderDetailView from "@/components/OrderDetailView";
import AdminOrderStatusForm from "@/components/AdminOrderStatusForm";
import { enrichOrderItemsWithGlb } from "@/lib/orderEnrich";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({ params }) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });

  if (!order) notFound();

  const enriched = await enrichOrderItemsWithGlb(order);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
      >
        <ChevronLeft size={16} />
        Back to orders
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {order.orderNumber}
        </h1>
        <p className="text-sm text-slate-500">
          Placed {new Date(order.createdAt).toLocaleString()}
        </p>
      </header>

      <section className="rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-violet-500/5 to-transparent p-5 ring-1 ring-violet-400/20">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/30">
            <Shield size={16} />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
            Admin controls
          </p>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-200">Customer</p>
            <p className="mt-1.5 text-sm font-semibold text-white">
              {order.user
                ? `${order.user.name} (${order.user.email})`
                : `${order.guestEmail} (guest)`}
            </p>
            <p className="text-sm text-slate-300">{order.guestPhone}</p>
          </div>
          <AdminOrderStatusForm orderNumber={order.orderNumber} status={order.status} />
        </div>
      </section>

      <OrderDetailView
        order={{
          ...enriched,
          shippingAddress: JSON.parse(order.shippingAddress),
          billingAddress: JSON.parse(order.billingAddress),
        }}
      />
    </div>
  );
}
