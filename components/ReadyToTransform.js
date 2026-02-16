"use client";

import Link from "next/link";

export default function ReadyToTransform() {
  return (
    <section className="bg-[#eef6f9] py-28 px-6">
      <div
        className="
          max-w-5xl mx-auto
          bg-[#eaf2f6]
          border border-[#d3e4ee]
          rounded-3xl
          py-20 px-6
          text-center
        "
      >
        {/* Small icon/text */}
        <div className="text-2xl mb-6">👓</div>

        {/* Heading */}
        <h2 className="text-4xl font-bold mb-6">
          Ready to Transform Your Shopping?
        </h2>

        {/* Description */}
        <p className="text-gray-600 max-w-2xl mx-auto mb-10">
          Join the revolution in eyewear shopping. Try on any glasses virtually
          with our advanced AI technology.
        </p>

        {/* CTA Button */}
        <Link href="/virtual-try-on">
          <button
            className="
              inline-flex items-center gap-3
              px-8 py-4
              bg-white
              rounded-full
              font-medium
              shadow-md
              transition-all duration-300
              hover:shadow-xl
              hover:scale-[1.03]
            "
          >
            ✨ Start Your Virtual Try-On
            <span className="text-lg">→</span>
          </button>
        </Link>
      </div>
    </section>
  );
}
