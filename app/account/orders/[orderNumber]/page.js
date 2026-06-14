import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import OrderDetailView from "@/components/OrderDetailView";
import CancelOrderButton from "@/components/CancelOrderButton";
import { enrichOrderItemsWithGlb } from "@/lib/orderEnrich";

export const dynamic = "force-dynamic";

export default async function AccountOrderDetailPage({ params }) {
  const { orderNumber } = await params;
  const session = await auth();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order || order.userId !== session.user.id) notFound();

  const enriched = await enrichOrderItemsWithGlb(order);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <ChevronLeft size={16} />
          Back to my orders
        </Link>
        {order.status === "PENDING" && (
          <CancelOrderButton orderNumber={order.orderNumber} />
        )}
      </div>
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
