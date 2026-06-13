import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// GET /api/orders/ORD-000001 — returns the order if the caller is allowed to see it.
// Access rules:
//   - Admins: any order.
//   - Logged-in users: only their own orders.
//   - Guests: must pass ?email=... matching the order's guestEmail.
export async function GET(request, { params }) {
  const { orderNumber } = await params;
  const session = await auth();
  const url = new URL(request.url);
  const email = url.searchParams.get("email")?.trim().toLowerCase();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const isAdmin = session?.user?.role === "ADMIN";
  const isOwner = session?.user?.id && order.userId === session.user.id;
  const isGuestMatch = email && order.guestEmail === email;

  if (!isAdmin && !isOwner && !isGuestMatch) {
    return NextResponse.json({ error: "Not authorized to view this order." }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
      billingAddress: JSON.parse(order.billingAddress),
    },
  });
}
