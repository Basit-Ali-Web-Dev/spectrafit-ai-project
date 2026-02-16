"use client";

import { Share2 } from "lucide-react";

export default function ShareYourLook() {
  return (
    <div className="min-h-screen bg-[#eef6f9] flex justify-center pt-20">
      
      <div
        className="
          w-[720px]
          h-[88px]
          rounded-2xl
          flex items-center
          gap-4
          px-6
          bg-linear-to-r
          from-[#8b5cf6]
          via-[#6d28d9]
          to-[#1f2937]
          shadow-lg
        "
      >
        {/* Rotating Icon */}
        <div
          className="
            w-11 h-11 rounded-xl
            bg-white/20
            flex items-center justify-center
            animate-spin-slow
          "
        >
          <Share2 className="text-white" size={20} />
        </div>

        {/* Text */}
        <div>
          <h3 className="text-white font-semibold text-lg leading-tight">
            Share Your Look
          </h3>
          <p className="text-white/80 text-sm">
            Show off your virtual try-on
          </p>
        </div>

      </div>
    </div>
  );
}
