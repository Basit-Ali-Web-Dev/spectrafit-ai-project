"use client";

import { Check, Upload } from "lucide-react";
import { useTryOnStore } from "@/stores/useTryOnStore";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function TryOnFrameGallery() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const setSelectedFrame = useTryOnStore((state) => state.setSelectedFrame);
  const addCustomFrame = useTryOnStore((state) => state.addCustomFrame);

  const handleUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    addCustomFrame(file);
    event.target.value = "";
    document
      .getElementById("virtual-try-on-stage")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="w-full bg-[#eef6f9] py-14">
      <div className="max-w-5xl mx-auto px-6">
        <div className="rounded-xl p-6 bg-white shadow-lg backdrop-blur-xl flex flex-col gap-8">

          <div className="flex flex-col md:flex-row md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#1f6f8b]">
                Frame Library
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-slate-900">
                Pick a frame, then jump into the camera
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                These frames use the real SVG overlays already stored in the
                project. You can also upload a transparent PNG, SVG, or WebP
                frame from your device.
              </p>
            </div>

            <div>
              <label
                htmlFor="custom-frame-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#1f6f8b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#175469]"
              >
                <Upload size={16} />
                Upload Custom Frame
              </label>
              <input
                id="custom-frame-upload"
                type="file"
                accept="image/png,image/svg+xml,image/webp"
                className="hidden"
                onChange={handleUpload}
              />
            </div>
          </div>

          {/* Gallery of Frames */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-8">
            {frames.map((frame) => {
              const isSelected = frame.id === selectedFrameId;
              const priceLabel =
                typeof frame.price === "number"
                  ? moneyFormatter.format(frame.price)
                  : "Custom upload";

              return (
                <div
                  key={frame.id}
                  className={`bg-[#eaf4f8] rounded-2xl p-5 flex flex-col transition-all duration-300 ${
                    isSelected
                      ? "border-[#1f6f8b] bg-white shadow-xl"
                      : "border-slate-200 bg-[#f6fbfd] hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <div
                    className={`rounded-2xl border p-6 ${frame.previewTone} flex justify-center relative`}
                  >
                    <img
                      src={frame.assetSrc}
                      alt={frame.name}
                      className="max-h-40 object-contain"
                    />
                    {isSelected && (
                      <div className="absolute top-3 right-3 bg-[#1f6f8b] rounded-full p-2 text-white">
                        <Check size={16} />
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-col gap-4">
                    <div>
                      <h4 className="font-semibold text-xl text-slate-900">{frame.name}</h4>
                      <p className="text-sm text-slate-600">{frame.description}</p>
                    </div>

                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-semibold text-sm text-[#1f6f8b]">
                          {priceLabel}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedFrame(frame.id);
                          document
                            .getElementById("virtual-try-on-stage")
                            ?.scrollIntoView({
                              behavior: "smooth",
                              block: "start",
                            });
                        }}
                        className={`rounded-2xl px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                          isSelected
                            ? "bg-slate-900 text-white hover:bg-slate-800"
                            : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {isSelected ? "Selected" : "Use This Frame"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}