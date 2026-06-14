import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { adjustStockInTx } from "@/lib/stockMovements";

const schema = z.object({
  delta: z.number().int().refine((v) => v !== 0, "Delta cannot be zero."),
  note: z.string().max(200).optional().default(""),
});

// POST /api/admin/products/[slug]/stock — manual stock adjust with audit row.
export async function POST(request, { params }) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  const session = guard.session;

  const { slug } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const product = await prisma.product.findUnique({
    where: { slug },
    select: { id: true, slug: true, stock: true, name: true },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      return adjustStockInTx(tx, product, parsed.data.delta, "MANUAL_ADJUST", {
        userId: session.user.id,
        note: parsed.data.note || null,
      });
    });
    return NextResponse.json({ product: result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
