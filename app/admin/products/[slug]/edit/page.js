import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import AdminProductForm from "@/components/AdminProductForm";
import StockAdjuster from "@/components/StockAdjuster";

export const dynamic = "force-dynamic";

function safeJson(value) {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export default async function EditProductPage({ params }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) notFound();

  // Get last 20 stock movements + the user who triggered each (if known).
  const rawMovements = await prisma.stockMovement.findMany({
    where: { productId: product.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  const userIds = [...new Set(rawMovements.map((m) => m.userId).filter(Boolean))];
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, email: true },
      })
    : [];
  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));
  const movements = rawMovements.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
    user: m.userId ? userMap[m.userId] : null,
  }));

  const initial = {
    ...product,
    bestFaceShapes: safeJson(product.bestFaceShapes),
    occasions: safeJson(product.occasions),
    styleKeywords: safeJson(product.styleKeywords),
  };

  return (
    <div className="space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
      >
        <ChevronLeft size={16} />
        Back to products
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <AdminProductForm mode="edit" initial={initial} />
        </div>
        <StockAdjuster
          slug={product.slug}
          currentStock={product.stock}
          movements={movements}
        />
      </div>
    </div>
  );
}
