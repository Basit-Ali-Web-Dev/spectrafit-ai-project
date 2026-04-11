import { NextResponse } from "next/server";
import { getProductById } from "@/lib/productCatalog";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const items = Array.isArray(body?.items) ? body.items : [];

  if (!items.length) {
    return NextResponse.json(
      { error: "Your cart is empty." },
      { status: 400 }
    );
  }

  const normalizedItems = [];

  for (const item of items) {
    const product = getProductById(item?.id);
    const quantity = Number(item?.quantity);

    if (!product || !Number.isFinite(quantity) || quantity < 1) {
      return NextResponse.json(
        { error: "One or more cart items are invalid." },
        { status: 400 }
      );
    }

    normalizedItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: Math.floor(quantity),
      subtotal: Number((product.price * Math.floor(quantity)).toFixed(2)),
    });
  }

  const total = Number(
    normalizedItems
      .reduce((sum, item) => sum + item.subtotal, 0)
      .toFixed(2)
  );

  return NextResponse.json({
    order: {
      id: `SP-${Date.now()}`,
      createdAt: new Date().toISOString(),
      currency: "USD",
      itemCount: normalizedItems.reduce((sum, item) => sum + item.quantity, 0),
      total,
      items: normalizedItems,
    },
  });
}
