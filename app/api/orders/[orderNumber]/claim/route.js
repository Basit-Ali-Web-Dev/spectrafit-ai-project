import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1).max(80).optional(),
});

// POST /api/orders/ORD-XXXXXX/claim — guest converts their order into a real account.
// Creates a User with the order's guestEmail, links this order to the new user,
// and snapshots the order's shipping + billing addresses into the Address table.
export async function POST(request, { params }) {
  const { orderNumber } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      id: true,
      userId: true,
      guestEmail: true,
      shippingAddress: true,
      billingAddress: true,
    },
  });
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.userId) {
    return NextResponse.json(
      { error: "This order is already linked to an account." },
      { status: 409 }
    );
  }

  const email = order.guestEmail;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      {
        error:
          "An account with this email already exists. Sign in and we'll show your order.",
      },
      { status: 409 }
    );
  }

  const shipping = JSON.parse(order.shippingAddress);
  const billing = JSON.parse(order.billingAddress);
  const fullName = parsed.data.name?.trim() || shipping.fullName;
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  // One transaction: create user, link order, save addresses, link past guest
  // orders with the same email so they all show up in /account/orders.
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: fullName,
        email,
        passwordHash,
        role: "USER",
      },
      select: { id: true },
    });

    await tx.order.updateMany({
      where: { guestEmail: email, userId: null },
      data: { userId: user.id },
    });

    const sameAddress =
      shipping.street === billing.street &&
      shipping.city === billing.city &&
      shipping.postalCode === billing.postalCode;

    await tx.address.create({
      data: {
        userId: user.id,
        fullName: shipping.fullName,
        phone: shipping.phone,
        street: shipping.street,
        city: shipping.city,
        state: shipping.state,
        postalCode: shipping.postalCode,
        country: shipping.country,
        isDefault: true,
      },
    });

    if (!sameAddress) {
      await tx.address.create({
        data: {
          userId: user.id,
          fullName: billing.fullName,
          phone: billing.phone,
          street: billing.street,
          city: billing.city,
          state: billing.state,
          postalCode: billing.postalCode,
          country: billing.country,
          isDefault: false,
        },
      });
    }
  });

  return NextResponse.json({ ok: true, email });
}
