"use client";

import { Eye, ShoppingCart } from "lucide-react";
import { useAddToCart } from "@/hooks/useAddToCart";

export default function GlassesCardsSection() {
  const addToCart = useAddToCart();

  return (
    <section className="w-full bg-[#eef6f9] py-14">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {[  
            {
              id: "shades-supreme",
              amount: 139.99,
              title: "Shades Supreme",
              price: "$139.99",
              desc: "Supreme shades for ultimate sun protection",
              tag: "Sunglasses",
              color: "Black",
              img: "https://i.imgur.com/3QZQZQk.png",
            },
            {
              id: "sunset-vibe",
              amount: 129.99,
              title: "Sunset Vibe",
              price: "$129.99",
              desc: "Trendy sunglasses for a vibrant lifestyle",
              tag: "Sunglasses",
              color: "Brown",
              img: "https://i.imgur.com/8sZQZQk.png",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-[#eaf4f8] rounded-2xl p-5 flex flex-col"
            >
              {/* Image */}
              <div className="bg-linear-to-b from-gray-200 to-gray-300 rounded-xl p-6 mb-5 flex justify-center relative">
                <img
                  src={item.img}
                  alt={item.title}
                  className="max-h-40 object-contain"
                />
                <span className="absolute top-3 right-3 text-gray-600 text-sm">⤢</span>
              </div>

              {/* Content */}
              <h3 className="font-semibold text-base mb-1">{item.title}</h3>
              <p className="font-bold mb-2">{item.price}</p>
              <p className="text-sm text-gray-600 mb-4">{item.desc}</p>

              {/* Tags */}
              <div className="flex gap-3 text-sm mb-6">
                <span className="bg-orange-400 text-white px-3 py-1 rounded-full">{item.tag}</span>
                <span className="text-gray-700">{item.color}</span>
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
                      id: item.id,
                      name: item.title,
                      price: item.amount,
                      image: item.img,
                    })
                  }
                  className="absolute right-0 bottom-0 w-10 h-10 flex items-center justify-center rounded-lg bg-green-500 text-white"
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
