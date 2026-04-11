"use client";

import { formatPrice, getProductsForGroup } from "@/lib/productCatalog";
import { useAddToCart } from "@/hooks/useAddToCart";
import { Eye, ShoppingCart } from "lucide-react";

export default function GlassesRowTwoSection() {
  const products = getProductsForGroup("glassesRowTwo");
  const addToCart = useAddToCart();

  return (
    <section className="w-full bg-[#eef6f9] py-14">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {products.map((item) => (
            <div
              key={item.id}
              className="bg-[#eaf4f8] rounded-2xl p-5 flex flex-col"
            >
              {/* IMAGE — SAME AS OTHER CARDS */}
              <div className="bg-linear-to-b from-gray-200 to-gray-300 rounded-xl p-6 mb-5 flex justify-center relative">
                <img
                  src={item.image}
                  alt={item.name}
                  className="max-h-40 object-contain"
                />
                <span className="absolute top-3 right-3 text-gray-600 text-sm">
                  ⤢
                </span>
              </div>

              {/* CONTENT */}
              <h3 className="font-semibold text-base mb-1">
                {item.name}
              </h3>

              <p className="font-bold mb-2">
                {formatPrice(item.price)}
              </p>

              <p className="text-sm text-gray-600 mb-4">
                {item.description}
              </p>

              {/* TAGS */}
              <div className="flex gap-3 text-sm mb-6">
                <span className="bg-orange-400 text-white px-3 py-1 rounded-full">
                  {item.tag}
                </span>
                <span className="text-gray-700">
                  {item.color}
                </span>
              </div>

              {/* BOTTOM — SAME ALIGNMENT */}
              <div className="mt-auto relative flex justify-center">
                <button className="flex items-center gap-2 text-sm text-gray-700">
                  <Eye size={16} />
                  Try On
                </button>

                <button
                  onClick={() => addToCart(item)}
                  className="absolute right-0 bottom-0 w-10 h-10 rounded-lg bg-green-500 text-white flex items-center justify-center"
                >
                  <ShoppingCart size={18} />
                </button>
              </div>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
