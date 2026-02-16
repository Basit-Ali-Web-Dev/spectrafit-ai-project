"use client";
import React from "react";
import { Check, X } from "lucide-react";

export default function Stats2() {
  return (
    <section className="w-[80vw] mx-auto rounded-3xl py-24 bg-linear-to-br from-[#2b2550] via-[#3a2d6d] to-[#5a3a8a] text-white">
      
      {/* Heading */}
      <div className="max-w-5xl mx-auto px-6 text-center mb-14">
        <h2 className="text-4xl font-bold mb-3">Choose Your Plan</h2>
        <p className="text-white/70">
          Select the perfect plan for your needs
        </p>
      </div>

      {/* Cards */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-6">

          {/* FREE */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-8">
            <h3 className="text-xl font-semibold mb-2">Free</h3>
            <p className="text-3xl font-bold mb-6">
              $0 <span className="text-base font-normal text-white/60">/ forever</span>
            </p>

            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Basic virtual try-on</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> 5 screenshots per day</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Standard quality</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Community support</li>
              <li className="flex items-center gap-2 text-white/40"><X className="text-red-400 w-4 h-4" /> No video recording</li>
              <li className="flex items-center gap-2 text-white/40"><X className="text-red-400 w-4 h-4" /> No analytics</li>
            </ul>
          </div>

          {/* PRO (Most Popular) */}
          <div className="relative rounded-2xl bg-white/15 backdrop-blur-xl border-2 border-blue-400 p-8 scale-[1.03]">
            
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 text-sm rounded-full bg-blue-500">
              Most Popular
            </span>

            <h3 className="text-xl font-semibold mb-2">Pro</h3>
            <p className="text-3xl font-bold mb-6 text-blue-400">
              $29 <span className="text-base font-normal text-white/60">/ per month</span>
            </p>

            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Unlimited screenshots</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> 4K video recording</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Advanced AI filters</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Custom color palettes</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Priority support</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Analytics dashboard</li>
            </ul>

            <button className="mt-8 w-full py-3 rounded-xl bg-linear-to-r from-blue-500 to-purple-500 font-semibold hover:opacity-90 transition">
              Get Started
            </button>
          </div>

          {/* ENTERPRISE */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 p-8">
            <h3 className="text-xl font-semibold mb-2">Enterprise</h3>
            <p className="text-3xl font-bold mb-6 text-pink-400">
              $99 <span className="text-base font-normal text-white/60">/ per month</span>
            </p>

            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Everything in Pro</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Custom branding</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> API access</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Advanced analytics</li>
              <li className="flex items-center gap-2"><Check className="text-green-400 w-4 h-4" /> Dedicated support</li>
            </ul>

            <button className="mt-8 w-full py-3 rounded-xl bg-linear-to-r from-pink-500 to-purple-500 font-semibold hover:opacity-90 transition">
              Get Started
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}
