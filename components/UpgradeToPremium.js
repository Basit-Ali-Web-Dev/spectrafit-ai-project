"use client";

import { Crown } from "lucide-react";

export default function UpgradeToPremium() {
  return (
    <section className="w-full bg-[#eef6f9] py-16">
      
      {/* Centered Container */}
      <div className="max-w-6xl mx-auto px-6">
        
        <div
          className="
            flex items-center justify-between
            rounded-3xl px-8 py-6
            bg-linear-to-r from-[#e6edff] via-[#eef2ff] to-[#f2e9ff]
            border border-white/60
            shadow-lg backdrop-blur-md
          "
        >
          
          {/* Left Content */}
          <div className="flex items-center gap-5">
            
            {/* Icon */}
            <div
              className="
                w-12 h-12 rounded-xl
                bg-linear-to-br from-indigo-500 to-purple-600
                flex items-center justify-center
                text-white
              "
            >
              <Crown size={22} />
            </div>

            {/* Text */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Upgrade to Premium
              </h3>
              <p className="text-sm text-gray-600">
                Unlock advanced features and unlimited usage
              </p>
            </div>
          </div>

          {/* Button */}
          <button
            className="
              px-6 py-3 rounded-xl
              bg-linear-to-r from-blue-500 to-purple-600
              text-white font-medium
              shadow-md
              transition-all duration-200
              hover:scale-105 hover:shadow-lg
              active:scale-95
            "
          >
            Upgrade Now
          </button>

        </div>

      </div>
    </section>
  );
}
