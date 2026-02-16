export default function WorksEverywhere() {
  return (
    <section className="w-full py-24 bg-[#eef6f9]">
      <div className="max-w-6xl mx-auto px-4 text-center">
        
        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-semibold text-gray-900">
          Works Everywhere
        </h2>
        <p className="mt-3 text-gray-600">
          Seamless experience across all your devices with responsive design
        </p>

        {/* Cards */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-10">
          
          {/* Card */}
          {[
            { label: "Mobile", type: "mobile" },
            { label: "Tablet", type: "tablet" },
            { label: "Desktop", type: "desktop" },
          ].map((item, i) => (
            <div
              key={i}
              className="group flex flex-col items-center"
            >
              <div
                className="
                  w-28 h-28 rounded-2xl
                  bg-[#eef3f7]
                  flex items-center justify-center
                  transition-all duration-300 ease-out
                  group-hover:scale-110
                  group-hover:bg-[#dbe6ee]
                "
              >
                {item.type === "mobile" && (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="1.8">
                    <rect x="7" y="2" width="10" height="20" rx="2" />
                    <circle cx="12" cy="18" r="1" />
                  </svg>
                )}

                {item.type === "tablet" && (
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="1.8">
                    <rect x="5" y="2" width="14" height="20" rx="2" />
                    <circle cx="12" cy="18" r="1" />
                  </svg>
                )}

                {item.type === "desktop" && (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="1.8">
                    <rect x="3" y="4" width="18" height="12" rx="2" />
                    <line x1="8" y1="20" x2="16" y2="20" />
                    <line x1="12" y1="16" x2="12" y2="20" />
                  </svg>
                )}
              </div>

              <p className="mt-4 font-medium text-gray-900">
                {item.label}
              </p>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}
