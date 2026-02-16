"use client";

export default function VirtualTryOnSection() {
  return (
    <section className="relative py-24 px-6 bg-[#eef7fb]">
      {/* ===== Heading Section ===== */}
      <div className="max-w-4xl mx-auto text-center mb-14">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          <span className="text-[#1f6f8b]">Professional</span>{" "}
          <span className="text-[#d89b2c]">Virtual Try-On</span>
        </h2>

        <p className="mt-5 text-lg text-gray-600 max-w-3xl mx-auto">
          Enterprise-grade AI-powered virtual try-on technology with custom
          upload support
        </p>
      </div>
     

      {/* ===== Glass Card ===== */}
      <div className="max-w-5xl mx-auto">
        <div
          className="
            relative
            rounded-3xl
            border border-white/40
            bg-linear-to-br from-[#d9eef6]/80 to-[#b9d7e6]/80
            backdrop-blur-xl
            shadow-[0_20px_60px_rgba(31,111,139,0.25)]
            px-10 py-24
            text-center
          "
        >
          {/* Icon */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-2xl bg-[#1f6f8b]/10 flex items-center justify-center">
              <svg
                width="44"
                height="44"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1f6f8b"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2" />
                <path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8" />
                <path d="M7 6V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
              </svg>
            </div>
          </div>

          {/* Text */}
          <h3 className="text-2xl md:text-3xl font-semibold text-gray-900">
            Select or Upload Glasses to Begin
          </h3>

          <p className="mt-4 text-lg text-[#1f6f8b]">
            Choose from our premium collection or upload your own glasses
          </p>
     
          {/* Placeholder (Future Camera Area) */}
          <div className="absolute inset-0 rounded-3xl pointer-events-none">
            <div className="absolute top-6 left-6 w-6 h-6 border-l-2 border-t-2 border-[#1f6f8b]/40 rounded-tl-lg" />
            <div className="absolute top-6 right-6 w-6 h-6 border-r-2 border-t-2 border-[#1f6f8b]/40 rounded-tr-lg" />
            <div className="absolute bottom-6 left-6 w-6 h-6 border-l-2 border-b-2 border-[#1f6f8b]/40 rounded-bl-lg" />
            <div className="absolute bottom-6 right-6 w-6 h-6 border-r-2 border-b-2 border-[#1f6f8b]/40 rounded-br-lg" />
          </div>
        </div>
      </div>
    </section>
  );
}
