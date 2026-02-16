"use client";

import Image from "next/image";

export default function StatsSection() {
  return (
    <section className="px-12 py-24 bg-[#eef6f9]">
      
      {/* Trusted brands */}
      <p className="text-center text-sm text-gray-600 mb-10">
        Trusted by leading eyewear brands
      </p>

      <div className="flex justify-center items-center gap-12 mb-20 opacity-80">
        <Image src="/brands/rayban.svg" alt="RayBan" width={90} height={30} />
        <Image src="/brands/oakley.svg" alt="Oakley" width={90} height={30} />
        <Image src="/brands/gucci.svg" alt="Gucci" width={90} height={30} />
        <Image src="/brands/prada.svg" alt="Prada" width={90} height={30} />
        <Image src="/brands/armani.svg" alt="Armani" width={90} height={30} />
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
        <StatCard title="1M+" subtitle="Try-Ons Completed" />
        <StatCard title="99.9%" subtitle="Accuracy Rate" />
        <StatCard title="50ms" subtitle="Response Time" />
        <StatCard title="150+" subtitle="Countries" />
      </div>
    </section>
  );
}

function StatCard({ title, subtitle }) {
  return (
    <div
      className="
        rounded-2xl p-8 text-center bg-[#e7f3f7]
        transition-all duration-300
        hover:scale-105 hover:shadow-xl hover:bg-[#cfe3ec]
        cursor-pointer
      "
    >
      <div className="text-4xl font-bold mb-2">{title}</div>
      <p className="text-gray-600 text-sm">{subtitle}</p>
    </div>
  );
}
