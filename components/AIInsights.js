export default function AIInsights() {
  const cardEffect =
    "transition-all duration-200 hover:scale-[1.02] active:scale-[0.96] cursor-pointer";

  return (
    <div className="min-h-screen bg-[#eaf1f6] flex justify-center py-16 px-4">
      <div className="w-full max-w-6xl rounded-2xl bg-linear-to-br from-[#1e2a36] to-[#223645] shadow-2xl p-8 text-white">

        {/* HEADER */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-orange-400 flex items-center justify-center text-black font-bold animate-spin-slow">
            AI
          </div>
          <div>
            <h2 className="text-xl font-semibold">AI Style Insights</h2>
            <p className="text-sm text-gray-300">
              Powered by Gemini AI · Personalized analysis
            </p>
          </div>
        </div>

        {/* PERFECT MATCH */}
        <div className={`bg-linear-to-r from-[#244b3e] to-[#2f6b56] rounded-xl p-8 text-center mb-8 ${cardEffect}`}>
          <h1 className="text-4xl font-bold text-green-400">91%</h1>
          <p className="mt-2 text-sm text-gray-200">AI Perfect Match Score</p>
          <p className="text-xs text-gray-300 mt-1">
            Based on Gemini AI facial analysis and style preferences
          </p>
        </div>

        {/* SCORES GRID */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">

          {/* FACE MATCH */}
          <InsightCard
            title="AI Face Match Score"
            desc="Perfect compatibility with your oval face shape"
            value="91.6%"
            bar="92%"
            color="bg-green-400"
            icon="👤"
          />

          {/* STYLE TREND */}
          <InsightCard
            title="Style Trend Analysis"
            desc="Balanced and sophisticated look"
            value="83.9%"
            bar="84%"
            color="bg-sky-400"
            icon="✨"
          />

          {/* COMFORT */}
          <InsightCard
            title="AI Comfort Prediction"
            desc="Predicted comfort from facial measurements"
            value="94.4%"
            bar="94%"
            color="bg-orange-400"
            icon="🪶"
          />

          {/* PERSONALIZATION */}
          <InsightCard
            title="Personalization Score"
            desc="How well this matches your features"
            value="93%"
            bar="93%"
            color="bg-pink-500"
            icon="🎯"
          />
        </div>

       {/* AI RECOMMENDATIONS */}
<h3 className="text-lg font-semibold mb-4 flex items-center gap-3">
  <span className="w-8 h-8 flex items-center justify-center rounded-lg bg-sky-500/20 text-sky-400 animate-spin-slow">
    🤖
  </span>
  AI Recommendations
</h3>

<div className="grid md:grid-cols-3 gap-6 mb-8">
  {[
    { num: 12, label: "AI Similar Styles", icon: "🧠" },
    { num: 8, label: "Trending Now", icon: "🔥" },
    { num: 5, label: "Perfect Matches", icon: "💎" },
  ].map((item, i) => (
    <div
      key={i}
      className="bg-white/5 rounded-xl p-6 flex items-center gap-4
                 transition-all duration-200 hover:scale-[1.02] active:scale-[0.96] cursor-pointer"
    >
      <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center animate-spin-slow">
        {item.icon}
      </div>

      <div>
        <p className="text-2xl text-sky-400 font-bold">{item.num}</p>
        <p className="text-sm text-gray-300">{item.label}</p>
      </div>
    </div>
  ))}
</div>


        {/* PERSONALIZED TIPS */}
<div className="bg-linear-to-r from-[#5a4a2c] to-[#6b5b35] rounded-xl p-6
                transition-all duration-200 hover:scale-[1.01] active:scale-[0.97] cursor-pointer">

  <div className="flex items-center gap-3 mb-3">
    <div className="w-9 h-9 rounded-lg bg-yellow-400/20 flex items-center justify-center animate-spin-slow">
      💡
    </div>
    <h3 className="font-semibold">AI Personalized Tips</h3>
  </div>

  <ul className="list-disc list-inside text-sm text-gray-200 space-y-2 pl-1">
    <li>Consider frames slightly wider than your face</li>
    <li>Bridge width should align with your nose bridge</li>
  </ul>
</div>


        {/* FACE SHAPE ANALYSIS */}
        <div className={`mt-10 bg-white/5 backdrop-blur-md rounded-xl p-6 ${cardEffect}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-400 animate-spin-slow">
              👤
            </div>
            <h3 className="text-lg font-semibold">Face Shape Analysis</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-4">
            <div>
              <p className="text-sm text-gray-400">Detected Shape</p>
              <p className="text-base font-semibold mt-1">Oval</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Best Styles</p>
              <p className="text-base font-semibold mt-1">
                Round, Aviator, Rectangle
              </p>
            </div>
          </div>

          <div className="mt-4 bg-sky-500/10 border border-sky-500/20 rounded-lg p-4 text-sm text-gray-200">
            💡 <span className="font-semibold">AI Tip:</span>
            Your oval face shape works best with frames that add contrast.
          </div>
        </div>

      </div>
    </div>
  );
}

/* SCORE CARD */
function InsightCard({ title, desc, value, bar, color, icon }) {
  return (
    <div className="bg-white/5 backdrop-blur-md rounded-xl p-6 transition-all duration-200 hover:scale-[1.02] active:scale-[0.96] cursor-pointer">
      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center animate-spin-slow">
          {icon}
        </div>

        <div className="flex-1">
          <h3 className="font-semibold mb-2">{title}</h3>
          <p className="text-sm text-gray-300 mb-3">{desc}</p>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className={`h-full ${color}`} style={{ width: bar }}></div>
          </div>
          <p className="text-right text-sm mt-2">{value}</p>
        </div>
      </div>
    </div>
  );
}
