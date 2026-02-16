"use client";
import { useState } from "react";
import CartPanel from "./CartPanel";

export default function CartButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Cart Icon */}
      <button
        onClick={() => setOpen(true)}
        className="fixed top-6 right-6 z-50 bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-lg transition"
      >
        🛒
      </button>

      {/* Slide Panel */}
      <CartPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}
