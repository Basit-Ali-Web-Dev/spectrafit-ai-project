import { prisma } from "@/lib/prisma";
import ShopFilters from "@/components/ShopFilters";
import ProductCard from "@/components/ProductCard";
import ShopSortDropdown from "@/components/ShopSortDropdown";

export const dynamic = "force-dynamic";

const PRICE_BUCKETS = {
  lt150: { lt: 150 },
  "150-200": { gte: 150, lte: 200 },
  gt200: { gt: 200 },
};

const SORTS = {
  trending: { trendScore: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
};

function arrify(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export default async function ShopPage({ searchParams }) {
  const sp = await searchParams;

  const categoryFilters = arrify(sp.category);
  const styleFamilyFilters = arrify(sp.styleFamily);
  const faceShapeFilters = arrify(sp.faceShape);
  const priceBucket = typeof sp.price === "string" ? sp.price : "";
  const inStockOnly = sp.inStock === "1";
  const sortKey = SORTS[sp.sort] ? sp.sort : "trending";

  const where = { active: true };
  if (categoryFilters.length) where.category = { in: categoryFilters };
  if (styleFamilyFilters.length) where.styleFamily = { in: styleFamilyFilters };
  if (PRICE_BUCKETS[priceBucket]) where.price = PRICE_BUCKETS[priceBucket];
  if (inStockOnly) where.stock = { gt: 0 };

  // Face shape lives in a JSON-stringified array column — pre-filter in SQL
  // with `contains` (cheap noisy filter), then refine in JS.
  if (faceShapeFilters.length) {
    where.AND = faceShapeFilters.map((fs) => ({
      bestFaceShapes: { contains: `"${fs}"` },
    }));
  }

  const allProducts = await prisma.product.findMany({
    where,
    orderBy: SORTS[sortKey],
  });

  // Exact-match face shape refinement (JSON parse).
  const products = faceShapeFilters.length
    ? allProducts.filter((p) => {
        try {
          const shapes = p.bestFaceShapes ? JSON.parse(p.bestFaceShapes) : [];
          return faceShapeFilters.every((fs) => shapes.includes(fs));
        } catch {
          return false;
        }
      })
    : allProducts;

  // Build facet counts from the full active catalog (so users can see
  // what's available before filtering).
  const fullCatalog = await prisma.product.findMany({
    where: { active: true },
    select: {
      category: true,
      styleFamily: true,
      bestFaceShapes: true,
    },
  });
  const facets = buildFacets(fullCatalog);

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
              Catalog
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Shop frames
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {products.length} frame{products.length !== 1 ? "s" : ""}
              {products.length !== allProducts.length || categoryFilters.length || styleFamilyFilters.length || faceShapeFilters.length || priceBucket || inStockOnly
                ? " match your filters"
                : " available"}
            </p>
          </div>

          <ShopSortDropdown current={sortKey} />
        </header>

        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <ShopFilters
            facets={facets}
            active={{
              category: categoryFilters,
              styleFamily: styleFamilyFilters,
              faceShape: faceShapeFilters,
              price: priceBucket,
              inStock: inStockOnly,
            }}
          />

          {products.length === 0 ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/5 p-12 text-center">
              <div>
                <p className="text-base font-semibold text-white">No matching frames</p>
                <p className="mt-1 text-sm text-slate-400">
                  Try removing a filter or two.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function buildFacets(rows) {
  const cats = new Map();
  const styles = new Map();
  const faceShapes = new Set();
  for (const r of rows) {
    if (r.category) cats.set(r.category, (cats.get(r.category) ?? 0) + 1);
    if (r.styleFamily) styles.set(r.styleFamily, (styles.get(r.styleFamily) ?? 0) + 1);
    if (r.bestFaceShapes) {
      try {
        for (const fs of JSON.parse(r.bestFaceShapes)) faceShapes.add(fs);
      } catch {}
    }
  }
  return {
    categories: [...cats.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count),
    styleFamilies: [...styles.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count),
    faceShapes: [...faceShapes].sort(),
  };
}

