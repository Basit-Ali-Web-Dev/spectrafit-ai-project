"use client";

export default function PremiumCollectionHeader() {
  return (
    <section className="w-full bg-[#eef6f9] py-10">
      
      {/* Centered Wrapper */}
      <div className="max-w-5xl mx-auto px-6">

        {/* Main Box */}
        <div className="bg-[#eaf4f8] rounded-2xl p-6 flex flex-col gap-5">

          {/* Top Row */}
          <div className="flex items-center justify-between">
            
            {/* Left title */}
            <div className="flex items-start gap-3">
              <span className="text-lg">✦</span>
              <div>
                <h2 className="text-lg font-semibold">
                  Premium Collection
                </h2>
                <p className="text-sm text-gray-600">
                  Handpicked designer frames & custom uploads
                </p>
              </div>
            </div>

            {/* Right buttons */}
            <div className="flex items-center gap-3">
              <button className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                ✕ Upload Custom ⬆
              </button>

              <button className="w-9 h-9 rounded-lg bg-white border flex items-center justify-center">
                ▦
              </button>

              <button className="w-9 h-9 rounded-lg bg-white border flex items-center justify-center">
                ☰
              </button>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="flex items-center justify-between flex-wrap gap-4">

            {/* Filters */}
            <div className="flex items-center gap-6 text-sm text-gray-700">

              <div className="flex items-center gap-2">
                <span>⏷</span>
                <span>Categories</span>
              </div>

              <div className="flex gap-2">
                <button className="px-3 py-1 rounded-md bg-white border text-sm">
                  All
                </button>
                <button className="px-3 py-1 rounded-md bg-white border text-sm font-medium">
                  Glasses
                </button>
                <button className="px-3 py-1 rounded-md bg-white border text-sm">
                  Sunglasses
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span>Sort by:</span>
                <select className="bg-white border rounded-md px-2 py-1 text-sm">
                  <option>Name</option>
                </select>
              </div>

            </div>

            {/* Items count */}
            <p className="text-sm text-gray-600">
              9 items
            </p>

          </div>

        </div>

      </div>
    </section>
  );
}
