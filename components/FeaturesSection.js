"use client";

import { ShoppingBag, Eye, Smile, Clock } from "lucide-react";

export default function FeaturesSection() {
  return (
    <section className="px-12 py-28 bg-[#eef6f9]">
      
      {/* Heading */}
      <div className="text-center max-w-3xl mx-auto mb-20">
        <h2 className="text-4xl font-bold mb-4">
          Why Choose Our Solution
        </h2>
        <p className="text-gray-600">
          Discover the advantages of virtual try-on technology for your eyewear shopping
        </p>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
        <FeatureCard
          icon={<ShoppingBag size={26} />}
          title="Shop Smarter"
          desc="Compare styles side-by-side before purchasing"
        />
        <FeatureCard
          icon={<Eye size={26} />}
          title="Perfect Fit"
          desc="See exactly how frames will look on your unique face shape"
        />
        <FeatureCard
          icon={<Smile size={26} />}
          title="Confidence"
          desc="Make eyewear purchases with 100% confidence"
        />
        <FeatureCard
          icon={<Clock size={26} />}
          title="Save Time"
          desc="Try dozens of styles in minutes instead of hours"
        />
      </div>
    </section>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div
      className="
        rounded-2xl p-8 bg-[#e7f3f7]
        transition-all duration-300
        hover:scale-105 hover:shadow-xl hover:bg-[#cfe3ec]
        cursor-pointer
      "
    >
      <div className="mb-6 text-gray-700">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">
        {desc}
      </p>
    </div>
  );
}
