"use client";
import { useState } from "react";

export default function FAQ() {
  const faqs = [
    {
      q: "How accurate is the virtual try-on?",
      a: "Our virtual try-on uses advanced AI-powered face tracking to provide highly accurate frame alignment. While results may vary slightly due to lighting and camera quality, most users find the experience very close to real-life fitting.",
    },
    {
      q: "Is my camera data stored or shared?",
      a: "No. Your camera data is processed in real time and is never stored, saved, or shared with any third party. Your privacy and data security are our top priorities.",
    },
    {
      q: "What devices are supported?",
      a: "The virtual try-on works on most modern smartphones, tablets, and desktop devices with a camera and an up-to-date browser. No additional apps or downloads are required.",
    },
    {
      q: "Can I try on prescription glasses?",
      a: "Yes. You can try on prescription frames using the virtual try-on feature to see how they look on your face before placing an order.",
    },
  ];

  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section
      id="faq"
      className="w-full py-28 bg-[#eef6f9]"
    >
      <div className="max-w-4xl mx-auto px-4 text-center">

        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-semibold text-gray-900">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-gray-600">
          Find answers to common questions about our virtual try-on technology
        </p>

        {/* FAQ List */}
        <div className="mt-16 space-y-6 text-left">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className="
                  group rounded-2xl border border-[#d6e3ec]
                  bg-[#eef3f7]
                  transition-all duration-300
                  hover:bg-[#dde8f0]
                  hover:shadow-lg
                "
              >
                {/* Question */}
                <button
                  onClick={() =>
                    setOpenIndex(isOpen ? null : index)
                  }
                  className="w-full flex items-center justify-between px-6 py-5 font-medium text-gray-900"
                >
                  <span>{item.q}</span>

                  <span
                    className={`
                      text-2xl transition-all duration-300
                      ${isOpen ? "rotate-90" : ""}
                      group-hover:translate-x-1
                    `}
                  >
                    ›
                  </span>
                </button>

                {/* Answer */}
                <div
                  className={`
                    overflow-hidden transition-all duration-300 ease-in-out
                    ${isOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0"}
                  `}
                >
                  <div className="px-6 pb-6 text-gray-600 leading-relaxed">
                    {item.a}
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
