"use client";

import { Sliders, Palette, Download, BarChart2 } from "lucide-react";

export default function ProStudioFeatures() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20 bg-[#eef6f9]">
      
      {/* ONE MAIN CONTAINER */}
      <div className="rounded-3xl bg-linear-to-br from-[#4b1c6b] via-[#5a2d82] to-[#6b4aa0] p-8 shadow-2xl">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          
          {/* Rotating Logo */}
          <div className="w-12 h-12 rounded-xl bg-linear-to-br from-pink-500 to-purple-500 flex items-center justify-center animate-spin-slow">
            <span className="text-white text-lg font-bold">✦</span>
          </div>

          <div>
            <h2 className="text-white text-xl font-semibold">
              Pro Studio Features
            </h2>
            <p className="text-white/70 text-sm">
              Advanced editing and analytics tools
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-10">
          <Tab icon={<Sliders size={16} />} label="Filters" active />
          <Tab icon={<Palette size={16} />} label="Colors" />
          <Tab icon={<Download size={16} />} label="Export" />
          <Tab icon={<BarChart2 size={16} />} label="Analytics" />
        </div>

        {/* Filters */}
        <h3 className="text-white font-semibold mb-6">
          Photo Filters
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Filter title="Original" gradient="from-blue-400 to-purple-400" />
          <Filter title="Vintage" gradient="from-[#d8c3a5] to-[#e6b89c]" />
          <Filter title="Cool" gradient="from-yellow-500 to-green-500" />
          <Filter title="Warm" gradient="from-purple-400 to-pink-500" />
          <Filter title="Dramatic" gradient="from-blue-500 to-purple-500" />
          <Filter title="Soft" gradient="from-sky-400 to-indigo-400" />
        </div>

      </div>
    </section>
  );
}

/* ---------- Small Components ---------- */

function Tab({ icon, label, active }) {
  return (
    <button
      className={`
        flex items-center gap-2 px-4 py-2 rounded-xl text-sm
        transition-all duration-200
        ${active
          ? "bg-pink-500 text-white shadow-lg scale-105"
          : "bg-white/10 text-white/80 hover:bg-white/20 hover:scale-105 active:scale-95"}
      `}
    >
      {icon}
      {label}
    </button>
  );
}

function Filter({ title, gradient }) {
  return (
    <div
      className="
        rounded-2xl p-6 border border-white/10
        hover:border-purple-300 hover:scale-[1.03]
        transition-all duration-300 cursor-pointer
      "
    >
      <div className={`h-20 rounded-xl bg-linear-to-r ${gradient}`} />
      <p className="mt-4 text-center text-white/90 text-sm">
        {title}
      </p>
    </div>
  );
}
