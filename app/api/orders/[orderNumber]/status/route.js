import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { adjustStockInTx } from "@/lib/stockMovements";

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
    if (becomingCancelled && !wasCancelled) {
      // Cancelling a live order → return stock.
      for (const item of existing.items) {
        const product = await tx.product.findUnique({
          where: { slug: item.productId },
          select: { id: true, stock: true, slug: true },
        });
        if (!product) continue;
        await adjustStockInTx(tx, product, item.quantity, "ORDER_CANCELLED", {
          orderNumber,
          userId: session.user.id,
        });
      }
    } else if (wasCancelled && !becomingCancelled) {
      // Re-activating a cancelled order → re-decrement stock.
      for (const item of existing.items) {
        const product = await tx.product.findUnique({
          where: { slug: item.productId },
          select: { id: true, stock: true, slug: true },
        });
        if (!product) continue;
        await adjustStockInTx(tx, product, -item.quantity, "ORDER_REACTIVATED", {
          orderNumber,
          userId: session.user.id,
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
