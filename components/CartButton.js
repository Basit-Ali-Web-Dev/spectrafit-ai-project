"use client";
import { useCartStore } from "@/stores/useCartStore";
import CartPanel from "./CartPanel";

export default function CartButton() {
  const open = useCartStore((state) => state.isOpen);
  const openCart = useCartStore((state) => state.openCart);
  const closeCart = useCartStore((state) => state.closeCart);

  return (
    <>
      {/* Cart Icon */}
      <button
        onClick={openCart}
        className="fixed top-6 right-6 z-50 bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-lg transition"
      >
        🛒
      </button>

      {/* Slide Panel */}
      <CartPanel open={open} onClose={closeCart} />
    </>
  );
}
