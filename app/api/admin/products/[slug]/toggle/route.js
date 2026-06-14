import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";

// POST /api/admin/products/[slug]/toggle — flip active flag.
export async function POST(request, { params }) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  const { slug } = await params;
  const existing = await prisma.product.findUnique({
    where: { slug },
    select: { active: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  const product = await prisma.product.update({
    where: { slug },
    data: { active: !existing.active },
    select: { slug: true, active: true },
  });
  return NextResponse.json({ product });
}
