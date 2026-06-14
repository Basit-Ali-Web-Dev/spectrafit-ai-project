"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import { formatPrice } from "@/lib/productCatalog";

export default function AddToCartBox({ product }) {
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 3;

  const adjust = (delta) => {
    setQty((q) => {
      const next = q + delta;
      if (next < 1) return 1;
      if (next > product.stock) return product.stock;
      return next;
    });
  };

  const handleAdd = () => {
    if (outOfStock) return;
    for (let i = 0; i < qty; i++) {
      addItem({
        id: product.slug,
        name: product.name,
        image: product.previewSrc ?? product.assetSrc ?? "",
        glbSrc: product.glbSrc ?? null,
        price: product.price,
      });
    }
    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
          {product.category}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">
          {product.name}
        </h1>
        {product.tag && (
          <span className="mt-3 inline-flex items-center rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-orange-200 ring-1 ring-orange-400/30">
            {product.tag}
          </span>
        )}
      </div>

      <p className="text-4xl font-bold text-white">{formatPrice(product.price)}</p>

      {product.description && (
        <p className="text-sm leading-7 text-slate-300">{product.description}</p>
      )}

      <div className="flex items-center gap-2 text-sm">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            outOfStock
              ? "bg-rose-400"
              : lowStock
                ? "bg-amber-400"
                : "bg-emerald-400"
          }`}
        />
        <span
          className={
            outOfStock
              ? "text-rose-300"
              : lowStock
                ? "text-amber-300"
                : "text-emerald-300"
          }
        >
          {outOfStock
            ? "Out of stock"
            : lowStock
              ? `Only ${product.stock} left in stock`
              : "In stock"}
        </span>
      </div>

      {!outOfStock && (
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1">
            <button
              type="button"
              onClick={() => adjust(-1)}
              disabled={qty <= 1}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:text-slate-600"
            >
              <Minus size={15} />
            </button>
            <span className="min-w-9 text-center text-sm font-semibold text-white">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => adjust(1)}
              disabled={qty >= product.stock}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:text-slate-600"
            >
              <Plus size={15} />
            </button>
          </div>
          <span className="text-xs text-slate-500">max {product.stock}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none disabled:hover:translate-y-0"
        >
          {added ? <Check size={18} /> : <ShoppingBag size={18} />}
          {outOfStock ? "Out of stock" : added ? "Added!" : `Add to cart · ${formatPrice(product.price * qty)}`}
        </button>
        <Link
          href="/virtual-try-on"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15 active:scale-[0.98]"
        >
          <Camera size={18} />
          Try on live
        </Link>
      </div>
    </div>
  );
}
