export default function LovedByUsers() {
  const reviews = [
    {
      name: "Sarah Johnson",
      role: "Fashion Blogger",
      text: "This is revolutionary! I can try on dozens of glasses in minutes. The AI tracking is incredibly accurate.",
      img: "https://i.pravatar.cc/100?img=47",
    },
    {
      name: "Michael Chen",
      role: "Tech Reviewer",
      text: "The technology behind this is impressive. Real-time face tracking with perfect glasses alignment.",
      img: "https://i.pravatar.cc/100?img=12",
    },
    {
      name: "Emma Davis",
      role: "Online Shopper",
      text: "Finally, I can shop for glasses online with confidence. No more guessing how they’ll look!",
      img: "https://i.pravatar.cc/100?img=32",
    },
  ];

  return (
    <section
      id="testimonials"
      className="w-full py-28 bg-[#eef6f9]"
    >
      <div className="max-w-7xl mx-auto px-4 text-center">
        
        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-semibold text-gray-900">
          Loved by Users
        </h2>
        <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
          Join thousands of satisfied customers who&apos;ve revolutionized their eyewear shopping
        </p>

        {/* Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-10">
          {reviews.map((item, i) => (
            <div
              key={i}
              className="
                group rounded-3xl border border-[#d6e3ec]
                bg-[#eef3f7]
                p-8 text-left
                transition-all duration-300 ease-out
                hover:bg-[#dde8f0]
                hover:scale-[1.04]
              "
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="#fbbf24"
                  >
                    <path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 20l1.2-6.5L2.5 8.9l6.6-.9L12 2z" />
                  </svg>
                ))}
              </div>

              {/* Review */}
              <p className="text-gray-700 leading-relaxed italic">
                “{item.text}”
              </p>

              {/* User */}
              <div className="flex items-center gap-4 mt-6">
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-gray-900">
                    {item.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    {item.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
