import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { adjustStockInTx } from "@/lib/stockMovements";

// POST /api/orders/ORD-XXXXXX/cancel
// Lets the owning customer cancel their own order while it's still PENDING.
// Restores stock for every item + logs a StockMovement per restored line.
export async function POST(request, { params }) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.userId !== session.user.id) {
    return NextResponse.json({ error: "Not your order." }, { status: 403 });
  }
  if (order.status !== "PENDING") {
    return NextResponse.json(
      { error: `Orders in status ${order.status} can't be cancelled.` },
      { status: 409 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    for (const item of order.items) {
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
    return tx.order.update({
      where: { orderNumber },
      data: { status: "CANCELLED" },
      select: { orderNumber: true, status: true },
    });
  });

  return NextResponse.json({ order: updated });
}
