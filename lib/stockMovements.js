// Helpers for keeping Product.stock in sync with a StockMovement audit row.
// Every stock change in the app should go through one of these so the
// admin can always answer "why does this product show 7 left?".

// Adjusts stock for a product, logs the movement, and returns the new product
// row. Must be called inside an existing prisma transaction.
//
// Args:
//   tx       — the prisma transaction client
//   product  — { id, stock } (read fresh before calling so before/after are accurate)
//   delta    — signed integer; negative removes stock
//   reason   — StockReason enum string
//   ctx      — optional { orderNumber, note, userId }
export async function adjustStockInTx(tx, product, delta, reason, ctx = {}) {
  if (!Number.isInteger(delta) || delta === 0) {
    throw new Error("Invalid stock delta");
  }
  const before = product.stock;
  const after = before + delta;
  if (after < 0) {
    throw new Error(
      `Not enough stock — would go from ${before} to ${after}.`
    );
  }
  const updated = await tx.product.update({
    where: { id: product.id },
    data: { stock: after },
    select: { id: true, slug: true, stock: true, name: true },
  });
  await tx.stockMovement.create({
    data: {
      productId: product.id,
      delta,
      before,
      after,
      reason,
      orderNumber: ctx.orderNumber ?? null,
      note: ctx.note ?? null,
      userId: ctx.userId ?? null,
    },
  });
  return updated;
}
