"use client";
import React from "react";

export default function Stats2() {
  return (
    <section className="w-full py-20 flex justify-center bg-[#eef3f6]">
      {/* Main Card */}
      <div className="w-full max-w-6xl px-6">
        <div className="relative rounded-3xl bg-gradient-to-br from-[#2d2f4a] via-[#5c4b7d] to-[#8b6fb3] p-10 text-white shadow-xl overflow-hidden">

          {/* Glow effect */}
          <div className="absolute inset-0 bg-white/10 backdrop-blur-2xl rounded-3xl" />

          {/* Content */}
          <div className="relative z-10">
            {/* Heading */}
            <h2 className="text-3xl md:text-4xl font-bold text-center">
              Premium Features
            </h2>
            <p className="text-center text-white/70 mt-3 max-w-xl mx-auto">
              Unlock the full potential of virtual try-on technology
            </p>

            {/* Cards Grid */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card */}
              {features.map((item, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:bg-white/15 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-black/30">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg">
                        {item.title}
                      </h4>
                      <span className="text-sm text-yellow-400">
                        👑 Premium
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-white/70 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Data */
const features = [
  {
    title: "AI-Powered Enhancement",
    desc: "Advanced machine learning for perfect fit detection",
    icon: "⚡",
  },
  {
    title: "Cloud Storage",
    desc: "Unlimited cloud storage for your try-on sessions",
    icon: "☁️",
  },
  {
    title: "Advanced Analytics",
    desc: "Detailed insights and usage statistics",
    icon: "📊",
  },
  {
    title: "Custom Branding",
    desc: "White-label solution with your brand colors",
    icon: "🎨",
  },
  {
    title: "Team Collaboration",
    desc: "Share and collaborate with team members",
    icon: "👥",
  },
  {
    title: "Enterprise Security",
    desc: "Advanced security and compliance features",
    icon: "🛡️",
  },
];
