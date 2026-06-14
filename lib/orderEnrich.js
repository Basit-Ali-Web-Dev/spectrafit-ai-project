import { prisma } from "./prisma";

// Given an Order with its items, returns a new copy where each item has
// `productGlb` filled in from the current Product table (or null if the
// product was removed or never had a glb).
// Caller still parses the address JSON strings — this only touches items.
export async function enrichOrderItemsWithGlb(order) {
  if (!order?.items?.length) return order;
  const slugs = order.items.map((it) => it.productId);
  const rows = await prisma.product.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, glbSrc: true },
  });
  const glbBySlug = Object.fromEntries(rows.map((r) => [r.slug, r.glbSrc]));
  return {
    ...order,
    items: order.items.map((it) => ({ ...it, productGlb: glbBySlug[it.productId] ?? null })),
  };
}
