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
    <aside
      className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-[400px] transform flex-col border-l border-slate-200 bg-white text-slate-950 shadow-2xl shadow-slate-950/15 transition-transform duration-300 ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white">
            <ShoppingCart size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-950">Selected Frames</h2>
            <p className="text-sm text-slate-500">
              {items.length} item{items.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-950"
          title="Close cart"
        >
          <X size={19} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 pb-32">
        {items.length === 0 ? (
          <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-violet-600 shadow-sm">
              <ShoppingCart size={24} />
            </div>
            <p className="mt-4 font-semibold text-slate-950">No frames selected yet</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Try on a frame, then add the one that feels right.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-24 rounded-lg bg-slate-50 object-contain"
                  />

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-950">{item.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatPrice(item.price)} each
                    </p>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    title="Remove item"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-1">
                    <QuantityButton
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      icon={<Minus size={15} />}
                    />
                    <span className="min-w-9 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <QuantityButton
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      icon={<Plus size={15} />}
                    />
                  </div>

                  <span className="font-bold text-slate-950">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="absolute bottom-0 w-full border-t border-slate-100 bg-white p-5">
        <div className="mb-4 flex justify-between">
          <span className="text-sm font-semibold text-slate-500">Total</span>
          <span className="text-xl font-bold text-slate-950">{formatPrice(total)}</span>
        </div>

        <button
          onClick={handleCheckout}
          className="min-h-12 w-full cursor-pointer rounded-lg bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300"
          disabled={items.length === 0 || isSubmitting}
        >
          {isSubmitting
            ? "Placing order..."
            : `Checkout (${items.length} item${items.length !== 1 ? "s" : ""})`}
        </button>
      </div>
    </aside>
  );
}

function QuantityButton({ onClick, icon }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-600 transition hover:bg-white hover:text-violet-600"
    >
      {icon}
    </button>
  );
}
