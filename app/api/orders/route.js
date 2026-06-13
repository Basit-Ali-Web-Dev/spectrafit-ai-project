import { NextResponse } from "next/server";
import { z } from "zod";
import { getProductById } from "@/lib/productCatalog";
import { prisma } from "@/lib/prisma";
import { nextOrderNumber } from "@/lib/orderNumber";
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

  // Validate items against the server-side catalog so the client can't fake prices.
  const orderItems = [];
  for (const item of items) {
    const product = getProductById(item.id);
    if (!product) {
      return NextResponse.json(
        { error: `Product "${item.id}" is no longer available.` },
        { status: 400 }
      );
    }
    const qty = Math.floor(item.quantity);
    orderItems.push({
      productId: product.id,
      productName: product.name,
      productImage: product.image,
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
