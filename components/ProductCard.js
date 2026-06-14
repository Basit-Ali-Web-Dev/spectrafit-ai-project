"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import FrameThumbnail from "./FrameThumbnail";
import { formatPrice } from "@/lib/productCatalog";
import { useCartStore } from "@/stores/useCartStore";

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 3;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem({
      id: product.slug,
      name: product.name,
      image: product.previewSrc ?? product.assetSrc ?? "",
      glbSrc: product.glbSrc ?? null,
      price: product.price,
    });
    openCart();
  };

  return (
    <Link
      href={`/shop/${product.slug}`}
      className={`group relative flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/5 shadow-sm transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/30 ${
        outOfStock ? "opacity-70" : ""
      }`}
    >
      <div className="relative aspect-[5/4] overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.12),transparent_45%),linear-gradient(135deg,#020617_0%,#111827_52%,#1e293b_100%)]">
        <FrameThumbnail
          productId={product.slug}
          glbSrc={product.glbSrc}
          imageFallback={product.previewSrc ?? product.assetSrc}
          alt={product.name}
        />
        {product.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-orange-500/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-orange-950/40">
            {product.tag}
          </span>
        )}
        {outOfStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-rose-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-300 ring-1 ring-rose-400/30">
            Sold out
          </span>
        ) : lowStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300 ring-1 ring-amber-400/30">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300">
          {product.category}
        </p>
        <h3 className="mt-1 truncate text-base font-semibold text-white group-hover:text-orange-200">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-lg font-bold text-white">{formatPrice(product.price)}</p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="mt-4 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
        >
          <ShoppingBag size={15} />
          {outOfStock ? "Out of stock" : "Add to cart"}
        </button>
      </div>
    </Link>
  );
}
