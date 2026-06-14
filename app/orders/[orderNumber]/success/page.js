import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";
import ClaimOrderForm from "@/components/ClaimOrderForm";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      orderNumber: true,
      total: true,
      guestEmail: true,
      createdAt: true,
      userId: true,
      shippingAddress: true,
    },
  });

  if (!order) notFound();

  const shipping = JSON.parse(order.shippingAddress);
  const isGuest = !order.userId;

  return (
    <main className="relative isolate min-h-[calc(100dvh-72px)] overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(16,185,129,0.18),transparent_38%),radial-gradient(circle_at_82%_72%,rgba(249,115,22,0.18),transparent_30%),linear-gradient(135deg,#020617_0%,#111827_48%,#172554_100%)]" />
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:56px_56px]" />

      <div className="relative mx-auto flex min-h-[calc(100dvh-72px)] max-w-xl items-start px-5 py-12">
        <div className="w-full space-y-5">
          {/* Confirmation card */}
          <div className="rounded-lg border border-white/10 bg-white/5 p-8 text-center shadow-xl shadow-slate-950/30 backdrop-blur">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
              <CheckCircle2 size={28} />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-emerald-200 backdrop-blur">
              <Sparkles size={14} />
              Order placed
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">
              Thank you!
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Order updates will go to{" "}
              <span className="font-semibold text-slate-200">{order.guestEmail}</span>.
            </p>

            <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-5 text-left">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                Order number
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-white">
                {order.orderNumber}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                    Total
                  </p>
                  <p className="mt-1 font-semibold text-white">
                    {formatPrice(order.total)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                    Payment
                  </p>
                  <p className="mt-1 font-semibold text-white">Cash on Delivery</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={
                  isGuest
                    ? `/orders/${order.orderNumber}?email=${encodeURIComponent(order.guestEmail)}`
                    : `/account/orders/${order.orderNumber}`
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98]"
              >
                <Package size={15} />
                View order
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15 active:scale-[0.98]"
              >
                Continue shopping
              </Link>
            </div>
          </div>

          {/* Claim-account form for guests */}
          {isGuest && (
            <ClaimOrderForm
              orderNumber={order.orderNumber}
              email={order.guestEmail}
              defaultName={shipping.fullName}
            />
          )}
        </div>
      </div>
    </main>
  );
}
