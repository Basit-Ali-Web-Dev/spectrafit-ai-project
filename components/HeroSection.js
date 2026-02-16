"use client";

import Image from "next/image";
import { Play, Camera } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HeroSection() {
  const router = useRouter();

  return (
    <section className="bg-[#eef6f9] grid grid-cols-1 md:grid-cols-2 gap-10 px-12 pt-10 items-center">
      
      {/* Left Content */}
      <div>
        <span className="inline-flex items-center gap-2 text-sm text-gray-600 mb-6">
          ✨ Powered by Advanced AI
        </span>

        <h1 className="text-5xl font-extrabold leading-tight mb-6">
          Find Your Perfect
        </h1>

        <p className="text-gray-600 max-w-xl mb-10">
          Experience glasses shopping redefined with our AI-powered virtual
          try-on. See how any frame looks on your face in real-time with
          99.9% accuracy.
        </p>

        <div className="flex items-center gap-5 mb-10">
          
          {/* Start Virtual Try-On */}
          <button
            onClick={() => router.push("/virtual-try-on")}
            className="
              flex items-center gap-2 bg-white px-6 py-4 rounded-xl
              shadow-md transition
              hover:shadow-lg hover:scale-105
            "
          >
            <Camera size={18} />
            Start Virtual Try-On
          </button>

          {/* Watch Demo */}
          <button className="flex items-center gap-2 px-6 py-4 rounded-xl border border-gray-300 hover:bg-white transition">
            <Play size={18} />
            Watch Demo
          </button>
        </div>

        <div className="flex gap-4 flex-wrap">
          <Badge text="Real-Time Tracking" />
          <Badge text="99.9% Accuracy" />
          <Badge text="Premium Frames" />
        </div>
      </div>

      {/* Right Visual */}
      <div className="relative flex justify-center">
        <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/60 to-transparent blur-3xl"></div>

        <Image
          src="/hero-face.svg"
          alt="Virtual Try On"
          width={420}
          height={420}
          className="relative z-10"
        />
      </div>
    </section>
  );
}

function Badge({ text }) {
  return (
    <div className="px-4 py-2 rounded-full bg-white shadow text-sm text-gray-700">
      {text}
    </div>
  );
}
