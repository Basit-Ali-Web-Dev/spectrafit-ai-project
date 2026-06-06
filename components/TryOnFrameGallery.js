"use client";

/* eslint-disable @next/next/no-img-element -- Gallery previews include local SVGs and custom blob URLs. */

import { useEffect } from "react";
import {
  BadgeCheck,
  Eye,
  Ruler,
  ScanFace,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Upload,
} from "lucide-react";
import { useAddToCart } from "@/hooks/useAddToCart";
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
  const addToCart = useAddToCart();

  useEffect(() => {
    if (document.querySelector("script[data-model-viewer]")) return;

    const script = document.createElement("script");
    script.type = "module";
    script.src =
      "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
    script.dataset.modelViewer = "1";
    document.head.appendChild(script);
  }, []);

  const handleTryOn = (frameId) => {
    setSelectedFrame(frameId);
    document
      .getElementById("virtual-try-on-stage")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#1f6f8b]">
              Curated Frame Library
            </p>
            <h3 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-slate-950">
              Choose a frame with recommendation-ready product details
            </h3>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Each frame now includes style family, fit, lens type, material,
              best face shapes, and use cases so the try-on and AI insights can
              recommend with better context.
            </p>
          </div>

          <label
            htmlFor="custom-frame-upload"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1f6f8b] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#175469] active:scale-[0.98]"
          >
            <Upload size={17} />
            Upload Custom Frame
          </label>
          <input
            id="custom-frame-upload"
            type="file"
            accept="image/png,image/svg+xml,image/webp,image/jpeg"
            className="hidden"
            onChange={handleUpload}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {frames.map((frame) => {
            const isSelected = frame.id === selectedFrameId;
            const isPurchasable =
              typeof frame.price === "number" && !frame.isCustom;
            const priceLabel =
              typeof frame.price === "number"
                ? moneyFormatter.format(frame.price)
                : "Custom upload";
            const faceShapes = frame.bestFaceShapes?.slice(0, 3) ?? ["Custom"];
            const occasions = frame.occasions?.slice(0, 2) ?? [frame.tag];

            return (
              <article
                key={frame.id}
                className={`group flex min-h-[560px] flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl ${
                  isSelected
                    ? "border-[#1f6f8b] ring-2 ring-[#1f6f8b]/20"
                    : "border-slate-200"
                }`}
              >
                <div className="relative h-56 overflow-hidden bg-gradient-to-br from-slate-50 via-[#eef6f9] to-white">
                  {frame.glbSrc ? (
                    <model-viewer
                      src={frame.glbSrc}
                      auto-rotate
                      rotation-per-second="18deg"
                      camera-controls
                      shadow-intensity="0.9"
                      exposure="1.08"
                      style={{
                        width: "100%",
                        height: "100%",
                        backgroundColor: "transparent",
                      }}
                    />
                  ) : (
                    <img
                      src={frame.previewSrc ?? frame.assetSrc}
                      alt={frame.name}
                      className="h-full w-full object-contain p-6 transition duration-300 group-hover:scale-[1.04]"
                    />
                  )}

                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                      {frame.category}
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1f6f8b] px-3 py-1 text-xs font-semibold text-white shadow-sm">
                        <BadgeCheck size={13} />
                        Selected
                      </span>
                    )}
                  </div>

                  <span className="absolute bottom-4 right-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white">
                    3D preview
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                        {frame.styleFamily ?? "Custom Frame"}
                      </p>
                      <h4 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
                        {frame.name}
                      </h4>
                    </div>
                    <p className="shrink-0 text-lg font-bold text-slate-950">
                      {priceLabel}
                    </p>
                  </div>

                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-slate-600">
                    {frame.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <DetailPill
                      icon={<Ruler size={15} />}
                      label="Fit"
                      value={frame.fit ?? "Adjustable"}
                    />
                    <DetailPill
                      icon={<ShieldCheck size={15} />}
                      label="Lens"
                      value={frame.lensType ?? "Custom lens"}
                    />
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      <ScanFace size={14} />
                      Best face shapes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {faceShapes.map((shape) => (
                        <span
                          key={shape}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                        >
                          {shape}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      <Sparkles size={14} />
                      Recommended for
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {occasions.map((occasion) => (
                        <span
                          key={occasion}
                          className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700"
                        >
                          {occasion}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto flex gap-3 pt-6">
                    <button
                      onClick={() => handleTryOn(frame.id)}
                      className={`inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition active:scale-[0.98] ${
                        isSelected
                          ? "bg-[#1f6f8b] text-white hover:bg-[#175469]"
                          : "bg-slate-950 text-white hover:bg-slate-800"
                      }`}
                    >
                      <Eye size={17} />
                      {isSelected ? "Trying On" : "Try On"}
                    </button>

                    <button
                      onClick={() =>
                        addToCart({
                          id: frame.id,
                          name: frame.name,
                          price: frame.price,
                          image: frame.previewSrc ?? frame.assetSrc,
                        })
                      }
                      disabled={!isPurchasable}
                      className={`inline-flex min-h-11 w-12 items-center justify-center rounded-lg transition active:scale-[0.98] ${
                        isPurchasable
                          ? "cursor-pointer bg-emerald-500 text-white hover:bg-emerald-600"
                          : "cursor-not-allowed bg-slate-200 text-slate-400"
                      }`}
                      title={isPurchasable ? "Add to cart" : "Custom frames cannot be purchased"}
                    >
                      <ShoppingCart size={18} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function DetailPill({ icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-sm font-medium text-slate-800">{value}</p>
    </div>
  );
}
