"use client";
import { useMemo, useState } from "react";

export default function CartPanel({ open, onClose }) {
  // Local cart state to avoid runtime ReferenceErrors when no global store is provided.
  const [items, setItems] = useState([]);

  const updateQuantity = (id, newQty) => {
    setItems((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, quantity: Math.max(0, newQty) } : it))
        .filter((it) => it.quantity > 0)
    );
  };

  const removeItem = (id) => setItems((prev) => prev.filter((it) => it.id !== id));

  const total = useMemo(() => items.reduce((s, it) => s + (it.price || 0) * (it.quantity || 0), 0), [items]);
  return (
    <div
      className={`fixed top-0 right-0 h-full w-[380px] bg-[#0f2437] text-white z-50 transform transition-transform duration-300 ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="bg-orange-500 p-2 rounded-lg">🛒</div>
          <div>
            <h2 className="font-semibold">Shopping Cart</h2>
            <p className="text-sm text-white/60">Your selected items</p>
          </div>
        </div>

        <button onClick={onClose} className="text-white/60 hover:text-white">
          ✕
        </button>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto p-5">
        {items.length === 0 ? (
          <div className="text-center text-white/60 py-8">
            Your cart is empty
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-[#152f47] rounded-xl p-4 flex gap-4 items-center mb-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-12 rounded-lg bg-black/30 object-contain"
              />

              <div className="flex-1">
                <h3 className="font-semibold">{item.name}</h3>
                <p className="text-sm text-white/60">${item.price} each</p>

                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-2 py-1 bg-white/10 rounded hover:bg-white/20"
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="px-2 py-1 bg-white/10 rounded hover:bg-white/20"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="text-orange-400 font-semibold">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="block text-red-400 hover:text-red-300 text-sm mt-1"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 w-full p-5 border-t border-white/10">
        <div className="flex justify-between mb-4">
          <span className="text-white/60">Total</span>
          <span className="text-orange-400 font-semibold">${total.toFixed(2)}</span>
        </div>

        <button className="w-full bg-orange-500 hover:bg-orange-600 text-black font-semibold py-3 rounded-xl disabled:opacity-50" disabled={items.length === 0}>
          Checkout ({items.length} item{items.length !== 1 ? 's' : ''})
        </button>
      </div>
    </div>
  );
}
