"use client";

import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import CartPanel from "./CartPanel";

export default function CartButton() {
  const open = useCartStore((state) => state.isOpen);
  const openCart = useCartStore((state) => state.openCart);
  const closeCart = useCartStore((state) => state.closeCart);
  const itemCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0)
  );

  return (
    <>
      <button
        onClick={openCart}
        className="relative inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white shadow-lg shadow-fuchsia-700/20 transition hover:from-fuchsia-600 hover:to-violet-700 active:scale-95"
        title="Open cart"
        aria-label={`Open cart${itemCount ? `, ${itemCount} items` : ""}`}
      >
        <ShoppingCart size={22} />
        {itemCount > 0 && (
          <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {itemCount > 9 ? "9+" : itemCount}
          </span>
        )}
      </button>

      <CartPanel open={open} onClose={closeCart} />
    </>
  );
}
