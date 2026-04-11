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
    <section className="w-full bg-[#eef6f9] py-10">
      <div className="mx-auto max-w-5xl px-6">
        <div className="rounded-[30px] border border-white/60 bg-white/75 p-6 shadow-[0_18px_60px_rgba(31,111,139,0.12)] backdrop-blur-xl">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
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

          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {frames.map((frame) => {
              const isSelected = frame.id === selectedFrameId;
              const priceLabel =
                typeof frame.price === "number"
                  ? moneyFormatter.format(frame.price)
                  : "Custom upload";

              return (
                <article
                  key={frame.id}
                  className={`rounded-[26px] border p-5 transition ${
                    isSelected
                      ? "border-[#1f6f8b] bg-white shadow-[0_18px_45px_rgba(31,111,139,0.16)]"
                      : "border-slate-200 bg-[#f6fbfd] hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <div
                    className={`rounded-3xl border border-white/70 bg-gradient-to-br p-6 ${frame.previewTone}`}
                  >
                    <img
                      src={frame.assetSrc}
                      alt={frame.name}
                      className="mx-auto h-24 w-auto object-contain"
                    />
                  </div>

                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        {frame.category}
                      </p>
                      <h4 className="mt-2 text-xl font-semibold text-slate-900">
                        {frame.name}
                      </h4>
                    </div>

                    {isSelected && (
                      <div className="rounded-full bg-[#1f6f8b] p-2 text-white">
                        <Check size={16} />
                      </div>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {frame.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <div>
                      <p className={`text-sm font-semibold ${frame.accentTone}`}>
                        {priceLabel}
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                        {frame.tag}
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
                      className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                        isSelected
                          ? "bg-slate-900 text-white hover:bg-slate-800"
                          : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {isSelected ? "Selected" : "Use This Frame"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
