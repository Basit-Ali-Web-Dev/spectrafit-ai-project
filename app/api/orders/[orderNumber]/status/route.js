import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

const schema = z.object({
  status: z.enum(STATUSES),
});

export async function PATCH(request, { params }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  const { orderNumber } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  const newStatus = parsed.data.status;

  const existing = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (existing.status === newStatus) {
    return NextResponse.json({ order: existing });
  }

  const wasCancelled = existing.status === "CANCELLED";
  const becomingCancelled = newStatus === "CANCELLED";

  const order = await prisma.$transaction(async (tx) => {
    // Cancelling a live order → return stock.
    if (becomingCancelled && !wasCancelled) {
      for (const item of existing.items) {
        await tx.product.update({
          where: { slug: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
    // Re-activating a cancelled order → re-decrement stock.
    if (wasCancelled && !becomingCancelled) {
      for (const item of existing.items) {
        await tx.product.update({
          where: { slug: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }

    return tx.order.update({
      where: { orderNumber },
      data: { status: newStatus },
      select: { orderNumber: true, status: true },
    });
  });

  return NextResponse.json({ order });
}
