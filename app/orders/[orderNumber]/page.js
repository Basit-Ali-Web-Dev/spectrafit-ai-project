import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import OrderDetailView from "@/components/OrderDetailView";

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
      <main className="min-h-[calc(100dvh-72px)] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Order is private</h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to your account or use the link from your confirmation email.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-orange-600"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ChevronLeft size={16} />
          Back to shop
        </Link>
        <OrderDetailView
          order={{
            ...order,
            shippingAddress: JSON.parse(order.shippingAddress),
            billingAddress: JSON.parse(order.billingAddress),
          }}
        />
      </div>
    </main>
  );
}
