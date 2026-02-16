"use client";
import React from "react";

export default function Stats3() {
  return (
    <section className="w-full py-20 flex justify-center bg-[#eef3f6]">
      {/* Wrapper */}
      <div className="w-full max-w-6xl px-6">
        <div className="relative rounded-3xl bg-linear-to-br from-[#2c2f4a] via-[#5d4b7e] to-[#8b6fb3] p-10 text-white shadow-xl overflow-hidden">

          {/* glass overlay */}
          <div className="absolute inset-0 bg-white/10 backdrop-blur-2xl rounded-3xl" />

          <div className="relative z-10">
            {/* Heading */}
            <h2 className="text-3xl md:text-4xl font-bold text-center">
              Success Stories
            </h2>
            <p className="text-center text-white/70 mt-3 max-w-xl mx-auto">
              See how businesses are transforming with our platform
            </p>

            {/* Stats Cards */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="rounded-2xl p-8 bg-linear-to-br from-blue-500/80 to-blue-700/80 text-center shadow-lg">
                <h3 className="text-5xl font-bold">300%</h3>
                <p className="mt-3 text-white/90">
                  Increase in online sales
                </p>
              </div>

              {/* Card 2 */}
              <div className="rounded-2xl p-8 bg-linear-to-br from-green-500/80 to-green-700/80 text-center shadow-lg">
                <h3 className="text-5xl font-bold">85%</h3>
                <p className="mt-3 text-white/90">
                  Reduction in returns
                </p>
              </div>

              {/* Card 3 */}
              <div className="rounded-2xl p-8 bg-linear-to-br from-yellow-400/80 to-orange-500/80 text-center shadow-lg">
                <h3 className="text-5xl font-bold flex justify-center items-center gap-1">
                  4.9 <span className="text-4xl">⭐</span>
                </h3>
                <p className="mt-3 text-white/90">
                  Customer satisfaction
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
