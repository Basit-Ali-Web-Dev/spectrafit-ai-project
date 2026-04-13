"use client";

import { Eye, ShoppingCart } from "lucide-react";
import { useAddToCart } from "@/hooks/useAddToCart";

export default function UrbanExplorerSection() {
  const addToCart = useAddToCart();

  return (
    <section className="w-full bg-[#eef6f9] py-14">
      <div className="max-w-5xl mx-auto px-6 flex justify-center">

        <div className="bg-[#eaf4f8] rounded-2xl p-5 flex flex-col w-full max-w-sm">
          {/* Image */}
          <div className="bg-linear-to-b from-gray-200 to-gray-300 rounded-xl p-6 mb-5 flex justify-center relative">
            <img
              src="https://i.imgur.com/6Xg1ZQk.png"
              alt="Urban Explorer"
              className="max-h-40 object-contain"
            />
            <span className="absolute top-3 right-3 text-gray-600 text-sm">⤢</span>
          </div>

          {/* Content */}
          <h3 className="font-semibold text-base mb-1">Urban Explorer</h3>
          <p className="font-bold mb-2">$134.99</p>
          <p className="text-sm text-gray-600 mb-4">
            Perfect for city adventures and sunny days
          </p>

          {/* Tags */}
          <div className="flex gap-3 text-sm mb-6">
            <span className="bg-orange-400 text-white px-3 py-1 rounded-full">Sunglasses</span>
            <span className="text-gray-700">Black</span>
          </div>

          {/* Bottom Buttons */}
          <div className="mt-auto relative flex justify-center">
            <button className="flex items-center gap-2 text-sm text-gray-700">
              <Eye size={16} />
              Try On
            </button>

            <button
              onClick={() =>
                addToCart({
                  id: "urban-explorer",
                  name: "Urban Explorer",
                  price: 134.99,
                  image: "https://i.imgur.com/6Xg1ZQk.png",
                })
              }
              className="absolute right-0 bottom-0 w-10 h-10 flex items-center justify-center rounded-lg bg-green-500 text-white"
            >
              <ShoppingCart size={18} />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
