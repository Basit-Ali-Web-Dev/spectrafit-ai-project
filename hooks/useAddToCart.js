"use client";

import { useCartStore } from "@/stores/useCartStore";

export function useAddToCart() {
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);

  return (product) => {
    addItem(product);
    openCart();
  };
}
