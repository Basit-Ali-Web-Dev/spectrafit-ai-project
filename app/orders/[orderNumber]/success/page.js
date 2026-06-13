import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: { orderNumber: true, total: true, guestEmail: true, createdAt: true, userId: true },
  });

  if (!order) notFound();

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 size={36} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Thank you!</h1>
        <p className="mt-2 text-slate-600">
          Your order is in. We&apos;ll contact{" "}
          <span className="font-semibold text-slate-900">{order.guestEmail}</span> with updates.
        </p>

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5 text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order number</p>
          <p className="font-mono text-xl font-bold text-slate-900">{order.orderNumber}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-slate-500">Total</p>
              <p className="font-semibold text-slate-900">{formatPrice(order.total)}</p>
            </div>
            <div>
              <p className="text-slate-500">Payment</p>
              <p className="font-semibold text-slate-900">Cash on Delivery</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={
              order.userId
                ? `/account/orders/${order.orderNumber}`
                : `/orders/${order.orderNumber}?email=${encodeURIComponent(order.guestEmail)}`
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-orange-600"
          >
            <Package size={16} />
            View order
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Continue shopping
          </Link>
        </div>

        {!order.userId && (
          <p className="mt-6 text-xs text-slate-500">
            Save your order number {" "}
            <span className="font-mono font-semibold text-slate-700">{order.orderNumber}</span>{" "}
            — you&apos;ll need it to track your order later.
          </p>
        )}
      </div>
    </main>
  );
}
