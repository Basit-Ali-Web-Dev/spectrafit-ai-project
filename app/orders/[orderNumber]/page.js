import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, LockKeyhole } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import OrderDetailView from "@/components/OrderDetailView";
import { enrichOrderItemsWithGlb } from "@/lib/orderEnrich";

export const dynamic = "force-dynamic";

export default async function PublicOrderPage({ params, searchParams }) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const session = await auth();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order) notFound();

  const isAdmin = session?.user?.role === "ADMIN";
  const isOwner = session?.user?.id && order.userId === session.user.id;
  const emailParam = sp?.email?.trim().toLowerCase();
  const isGuestMatch = emailParam && order.guestEmail === emailParam;

  if (!isAdmin && !isOwner && !isGuestMatch) {
    return (
      <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-16 text-white">
        <div className="mx-auto max-w-md rounded-lg border border-white/10 bg-white/5 p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-white/10 text-violet-200">
            <LockKeyhole size={26} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">Order is private</h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to your account or use the link from your confirmation email.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98]"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const enriched = await enrichOrderItemsWithGlb(order);

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <ChevronLeft size={16} />
          Back to shop
        </Link>
        <OrderDetailView
          order={{
            ...enriched,
            shippingAddress: JSON.parse(order.shippingAddress),
            billingAddress: JSON.parse(order.billingAddress),
          }}
        />
      </div>
    </main>
  );
}
