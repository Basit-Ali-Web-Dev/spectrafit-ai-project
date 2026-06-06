"use client";

import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import CartPanel from "./CartPanel";

export default function CartButton() {
  const open = useCartStore((state) => state.isOpen);
  const openCart = useCartStore((state) => state.openCart);
  const closeCart = useCartStore((state) => state.closeCart);

  return (
    <>
      <button
        onClick={openCart}
        className="fixed right-6 top-24 z-50 inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white shadow-lg shadow-fuchsia-700/25 transition hover:from-fuchsia-600 hover:to-violet-700 active:scale-95"
        title="Open cart"
      >
        <ShoppingCart size={22} />
      </button>

      <CartPanel open={open} onClose={closeCart} />
    </>
  );
}
