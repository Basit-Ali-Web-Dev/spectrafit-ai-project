import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { nextOrderNumber } from "@/lib/orderNumber";
import { adjustStockInTx } from "@/lib/stockMovements";
import { auth } from "@/auth";

const addressSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(80),
  phone: z.string().min(7, "Phone is required").max(30),
  street: z.string().min(3, "Street is required").max(200),
  city: z.string().min(1, "City is required").max(80),
  state: z.string().min(1, "State / region is required").max(80),
  postalCode: z.string().min(2, "Postal code is required").max(20),
  country: z.string().min(2, "Country is required").max(80),
});

const itemSchema = z.object({
  id: z.string(),
  quantity: z.number().int().positive(),
});

const orderSchema = z.object({
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Phone is required").max(30),
  shipping: addressSchema,
  billing: addressSchema,
  notes: z.string().max(500).optional().or(z.literal("")),
  items: z.array(itemSchema).min(1, "Your cart is empty"),
});

export async function POST(request) {
  const session = await auth();
  const body = await request.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid order data" },
      { status: 400 }
    );
  }

  const { email, phone, shipping, billing, notes, items } = parsed.data;

  // Look up each cart item against the live Product table so the server is
  // the price + stock authority. Aggregate quantities for the same product
  // id so we charge / decrement once.
  const grouped = new Map();
  for (const it of items) {
    const qty = Math.floor(it.quantity);
    grouped.set(it.id, (grouped.get(it.id) ?? 0) + qty);
  }

  const productIds = [...grouped.keys()];
  const products = await prisma.product.findMany({
    where: { slug: { in: productIds }, active: true },
  });
  const productBySlug = Object.fromEntries(products.map((p) => [p.slug, p]));

  const orderItems = [];
  for (const [slug, qty] of grouped) {
    const product = productBySlug[slug];
    if (!product) {
      return NextResponse.json(
        { error: `"${slug}" is no longer available.` },
        { status: 400 }
      );
    }
    if (product.stock < qty) {
      return NextResponse.json(
        {
          error:
            product.stock === 0
              ? `${product.name} is out of stock.`
              : `Only ${product.stock} of ${product.name} left.`,
        },
        { status: 409 }
      );
    }
    orderItems.push({
      productId: product.slug,
      productName: product.name,
      productImage: product.previewSrc ?? product.assetSrc ?? "",
      price: product.price,
      quantity: qty,
      subtotal: Number((product.price * qty).toFixed(2)),
    });
  }

  const subtotal = Number(
    orderItems.reduce((sum, it) => sum + it.subtotal, 0).toFixed(2)
  );
  const shippingFee = 0;
  const total = Number((subtotal + shippingFee).toFixed(2));
  const itemCount = orderItems.reduce((sum, it) => sum + it.quantity, 0);

  const order = await prisma.$transaction(async (tx) => {
    const orderNumber = await nextOrderNumber(tx);
    // Decrement stock + log a StockMovement per item.
    for (const it of orderItems) {
      const product = productBySlug[it.productId];
      await adjustStockInTx(tx, product, -it.quantity, "ORDER_PLACED", {
        orderNumber,
        userId: session?.user?.id ?? null,
      });
    }
    return tx.order.create({
      data: {
        orderNumber,
        userId: session?.user?.id ?? null,
        status: "PENDING",
        paymentMethod: "COD",
        guestEmail: email.trim().toLowerCase(),
        guestPhone: phone.trim(),
        shippingAddress: JSON.stringify(shipping),
        billingAddress: JSON.stringify(billing),
        subtotal,
        shipping: shippingFee,
        total,
        itemCount,
        currency: "USD",
        notes: notes?.trim() || null,
        items: { create: orderItems },
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
      },
    });
  });

  return NextResponse.json({ order }, { status: 201 });
}
