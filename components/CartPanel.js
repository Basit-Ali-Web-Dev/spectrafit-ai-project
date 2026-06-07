"use client";

/* eslint-disable @next/next/no-img-element -- Cart item images come from local previews and custom uploads. */

import { useMemo, useState } from "react";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/productCatalog";
import { useCartStore } from "@/stores/useCartStore";

export default function CartPanel({ open, onClose }) {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0),
    [items]
  );

  if (!open) {
    return null;
  }

  const handleCheckout = async () => {
    if (!items.length || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.error || "Unable to place your order right now.");
      }

      clearCart();
      onClose();
      window.alert(`Order ${data.order.id} placed successfully.`);
    } catch (error) {
      window.alert(error.message || "Unable to place your order right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80]">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-slate-950/65 backdrop-blur-sm"
        aria-label="Close cart overlay"
        onClick={onClose}
      />

      <aside className="absolute right-3 top-3 flex h-[calc(100dvh-1.5rem)] w-[min(420px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-white/10 bg-slate-950 text-white shadow-2xl shadow-slate-950/40">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white">
              <ShoppingCart size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-white">Your Selection</h2>
              <p className="text-sm text-slate-400">
                {items.length} item{items.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
            title="Close cart"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 pb-5">
          {items.length === 0 ? (
            <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/5 p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-fuchsia-300 shadow-sm">
                <ShoppingCart size={24} />
              </div>
              <p className="mt-4 font-semibold text-white">No frames selected yet</p>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Try on a frame, then add the one that feels right.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-white/10 bg-white/5 p-4 shadow-sm"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-24 rounded-lg bg-white/10 object-contain"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-white">{item.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {formatPrice(item.price)} each
                      </p>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                      title="Remove item"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 p-1">
                      <QuantityButton
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        icon={<Minus size={15} />}
                      />
                      <span className="min-w-9 text-center text-sm font-semibold text-white">
                        {item.quantity}
                      </span>
                      <QuantityButton
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        icon={<Plus size={15} />}
                      />
                    </div>

                    <span className="font-bold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-white/10 bg-slate-950 p-5">
          <div className="mb-4 flex justify-between">
            <span className="text-sm font-semibold text-slate-400">Total</span>
            <span className="text-xl font-bold text-white">{formatPrice(total)}</span>
          </div>

          <button
            onClick={handleCheckout}
            className="min-h-12 w-full cursor-pointer rounded-lg bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            disabled={items.length === 0 || isSubmitting}
          >
            {isSubmitting
              ? "Placing order..."
              : `Checkout (${items.length} item${items.length !== 1 ? "s" : ""})`}
          </button>
        </div>
      </aside>
    </div>
  );
}

function QuantityButton({ onClick, icon }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
    >
      {icon}
    </button>
  );
}
