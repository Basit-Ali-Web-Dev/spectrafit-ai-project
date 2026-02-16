"use client";

export default function CuttingEdgeFeatures() {
  const features = [
    {
      title: "AI-Powered Face Detection",
      desc: "Advanced machine learning algorithms for precise facial landmark detection",
      icon: "🤖",
      cardBg: "bg-[#eaf4f8]",
      iconBg: "bg-white/70",
    },
    {
      title: "Real-Time Tracking",
      desc: "Instant glasses overlay with 60fps performance and zero lag",
      icon: "⚡",
      cardBg: "bg-[#eaf4f8]",
      iconBg: "bg-gradient-to-br from-pink-500 to-purple-500 text-white",
    },
    {
      title: "Premium Quality",
      desc: "4K resolution support with professional-grade rendering",
      icon: "👑",
      cardBg: "bg-[#eaf4f8]",
      iconBg: "bg-gradient-to-br from-orange-400 to-yellow-400 text-white",
    },
    {
      title: "Privacy First",
      desc: "All processing happens locally — your data never leaves your device",
      icon: "🛡️",
      cardBg: "bg-[#eaf4f8]",
      iconBg: "bg-gradient-to-br from-green-500 to-emerald-500 text-white",
    },
  ];

  return (
    <section
      id="features"
      className="bg-[#eef6f9] py-24 px-6"
    >
      {/* Heading */}
      <div className="text-center mb-20">
        <h2 className="text-4xl font-bold mb-4">
          Cutting-Edge Features
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Powered by the latest AI technology for the most accurate virtual try-on experience
        </p>
      </div>

      {/* Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        {features.map((item, index) => (
          <div
            key={index}
            className={`group ${item.cardBg}
              rounded-3xl p-10 border border-white/60
              transition-all duration-300
              hover:-translate-y-2 hover:bg-[#cfe3ec] hover:shadow-xl`}
          >
            {/* Icon */}
            <div
              className={`w-14 h-14 mb-6 flex items-center justify-center
                rounded-xl ${item.iconBg}
                transition-transform duration-500
                group-hover:rotate-[360deg]`}
            >
              <span className="text-xl">{item.icon}</span>
            </div>

            {/* Text */}
            <h3 className="text-lg font-semibold mb-3">
              {item.title}
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
