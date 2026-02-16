"use client";

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="px-12 py-24 bg-[#eef6f9]"
    >
      
      {/* Heading */}
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4">
          How It Works
        </h2>
        <p className="text-gray-600">
          Get started with virtual try-on in just a few simple steps
        </p>
      </div>

      {/* Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

        {[{
          step: "1",
          title: "Enable Camera Access",
          desc: "Allow camera permissions to start the virtual try-on experience.",
        },{
          step: "2",
          title: "Position Your Face",
          desc: "Center your face in the frame for optimal tracking accuracy.",
        },{
          step: "3",
          title: "Try On Glasses",
          desc: "Browse our collection and see how different glasses look on you.",
        }].map((item, i) => (
          <div
            key={i}
            className="
              bg-[#f4fbff]
              border border-[#d6ecf6]
              p-12 rounded-2xl text-center
              transition-all duration-300
              hover:scale-[1.03]
              hover:bg-[#e9f4fa]
              hover:shadow-lg
            "
          >
            <div className="text-2xl font-bold mb-4">
              {item.step}
            </div>

            <h3 className="font-semibold mb-3">
              {item.title}
            </h3>

            <p className="text-sm text-gray-600">
              {item.desc}
            </p>
          </div>
        ))}

      </div>
    </section>
  );
}
