import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";
import { CANONICAL_CATEGORIES } from "@/lib/productSchema";
import AdminProductRow from "@/components/AdminProductRow";

export const dynamic = "force-dynamic";

export default async function AdminProductsListPage({ searchParams }) {
  const sp = await searchParams;
  const q = sp?.q?.trim();
  const category = sp?.category && sp.category !== "ALL" ? sp.category : null;
  const status = sp?.status && sp.status !== "ALL" ? sp.status : null;

  const where = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { slug: { contains: q.toLowerCase() } },
    ];
  }
  if (category) where.category = category;
  if (status === "ACTIVE") where.active = true;
  if (status === "INACTIVE") where.active = false;

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} product{products.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98]"
        >
          <Plus size={16} />
          New product
        </Link>
      </header>

      <form
        action="/admin/products"
        method="get"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-white/5 bg-slate-900/60 p-4 shadow-sm"
      >
        <div className="relative min-w-[240px] flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder="Search by name or slug"
            className="block w-full rounded-lg border border-white/10 bg-slate-950/60 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
        <select
          name="category"
          defaultValue={category || "ALL"}
          className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-medium text-white outline-none transition focus:border-orange-500/60"
        >
          <option value="ALL" className="bg-slate-900">All categories</option>
          {CANONICAL_CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-slate-900">{c}</option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={status || "ALL"}
          className="rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm font-medium text-white outline-none transition focus:border-orange-500/60"
        >
          <option value="ALL" className="bg-slate-900">Any status</option>
          <option value="ACTIVE" className="bg-slate-900">Active</option>
          <option value="INACTIVE" className="bg-slate-900">Inactive</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98]"
        >
          Filter
        </button>
        {(q || category || status) && (
          <Link
            href="/admin/products"
            className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Clear
          </Link>
        )}
      </form>

      <section className="overflow-hidden rounded-xl border border-white/5 bg-slate-900/60 shadow-sm">
        {products.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">No products match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/5 bg-white/5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((p) => (
                  <AdminProductRow
                    key={p.id}
                    product={{
                      ...p,
                      priceFormatted: formatPrice(p.price),
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
