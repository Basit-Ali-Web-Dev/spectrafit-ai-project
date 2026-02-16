export default function StatsSection() {
  return (
    <section className="w-full py-14 bg-[#eef6f9]">
      <div className="max-w-5xl mx-auto px-6 bg-[#eef4f8] rounded-2xl p-6 shadow-sm">

        {/* Heading */}
        <h3 className="text-center text-sm font-semibold text-gray-700 mb-6">
          Premium Collection Stats
        </h3>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">

          {/* Stat 1 */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-yellow-500 text-2xl">✨</div> {/* Premium Styles icon */}
            <p className="text-xl font-bold text-gray-900">9</p>
            <p className="text-sm text-gray-600">Premium Styles</p>
          </div>

          {/* Stat 2 */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-indigo-500 text-2xl">📤</div> {/* Custom Uploads icon */}
            <p className="text-xl font-bold text-gray-900">0</p>
            <p className="text-sm text-gray-600">Custom Uploads</p>
          </div>

          {/* Stat 3 */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-purple-600 text-2xl">🤖</div>
            <p className="text-xl font-bold text-gray-900">AI</p>
            <p className="text-sm text-gray-600">Powered</p>
          </div>

          {/* Stat 4 */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-black text-2xl">📷</div>
            <p className="text-xl font-bold text-gray-900">4K</p>
            <p className="text-sm text-gray-600">Quality</p>
          </div>

        </div>
      </div>
    </section>
  );
}
