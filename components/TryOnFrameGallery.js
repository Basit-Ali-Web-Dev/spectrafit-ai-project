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
} from "lucide-react";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useTryOnStore } from "@/stores/useTryOnStore";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const FRAME_ACCENTS = {
  "aviator-air": {
    card: "hover:shadow-orange-950/30",
    selected: "border-orange-500 ring-2 ring-orange-500/20",
    media: "from-slate-950 via-amber-950 to-orange-950",
    selectedBadge: "bg-orange-500",
    category: "bg-orange-50 text-orange-700",
    faceChip: "bg-sky-50 text-sky-700",
    occasionChip: "bg-amber-50 text-amber-700",
  },
  "wayfarer-core": {
    card: "hover:shadow-sky-950/30",
    selected: "border-sky-500 ring-2 ring-sky-500/20",
    media: "from-slate-950 via-sky-950 to-cyan-950",
    selectedBadge: "bg-sky-500",
    category: "bg-sky-50 text-sky-700",
    faceChip: "bg-indigo-50 text-indigo-700",
    occasionChip: "bg-cyan-50 text-cyan-700",
  },
  "round-studio": {
    card: "hover:shadow-fuchsia-950/30",
    selected: "border-fuchsia-500 ring-2 ring-fuchsia-500/20",
    media: "from-slate-950 via-fuchsia-950 to-pink-950",
    selectedBadge: "bg-fuchsia-500",
    category: "bg-fuchsia-50 text-fuchsia-700",
    faceChip: "bg-violet-50 text-violet-700",
    occasionChip: "bg-pink-50 text-pink-700",
  },
  "square-focus": {
    card: "hover:shadow-blue-950/30",
    selected: "border-blue-500 ring-2 ring-blue-500/20",
    media: "from-slate-950 via-blue-950 to-indigo-950",
    selectedBadge: "bg-blue-500",
    category: "bg-blue-50 text-blue-700",
    faceChip: "bg-cyan-50 text-cyan-700",
    occasionChip: "bg-indigo-50 text-indigo-700",
  },
  "cateye-muse": {
    card: "hover:shadow-rose-950/30",
    selected: "border-rose-500 ring-2 ring-rose-500/20",
    media: "from-slate-950 via-rose-950 to-fuchsia-950",
    selectedBadge: "bg-rose-500",
    category: "bg-rose-50 text-rose-700",
    faceChip: "bg-pink-50 text-pink-700",
    occasionChip: "bg-fuchsia-50 text-fuchsia-700",
  },
  "luxury-line": {
    card: "hover:shadow-violet-950/30",
    selected: "border-violet-500 ring-2 ring-violet-500/20",
    media: "from-slate-950 via-violet-950 to-slate-900",
    selectedBadge: "bg-violet-500",
    category: "bg-violet-50 text-violet-700",
    faceChip: "bg-slate-100 text-slate-700",
    occasionChip: "bg-purple-50 text-purple-700",
  },
  "crystal-clear": {
    card: "hover:shadow-cyan-950/30",
    selected: "border-cyan-500 ring-2 ring-cyan-500/20",
    media: "from-slate-950 via-cyan-950 to-slate-900",
    selectedBadge: "bg-cyan-500",
    category: "bg-cyan-50 text-cyan-700",
    faceChip: "bg-slate-100 text-slate-700",
    occasionChip: "bg-blue-50 text-blue-700",
  },
  "neon-wrap": {
    card: "hover:shadow-cyan-950/30",
    selected: "border-cyan-500 ring-2 ring-cyan-500/20",
    media: "from-slate-950 via-cyan-950 to-blue-950",
    selectedBadge: "bg-cyan-500",
    category: "bg-cyan-100 text-cyan-800",
    faceChip: "bg-blue-50 text-blue-700",
    occasionChip: "bg-cyan-50 text-cyan-700",
  },
  "titan-browline": {
    card: "hover:shadow-amber-950/30",
    selected: "border-amber-500 ring-2 ring-amber-500/20",
    media: "from-slate-950 via-amber-950 to-slate-900",
    selectedBadge: "bg-amber-500",
    category: "bg-amber-50 text-amber-800",
    faceChip: "bg-orange-50 text-orange-700",
    occasionChip: "bg-slate-100 text-slate-700",
  },
  "rimless-air": {
    card: "hover:shadow-blue-950/30",
    selected: "border-blue-500 ring-2 ring-blue-500/20",
    media: "from-slate-950 via-blue-950 to-cyan-950",
    selectedBadge: "bg-blue-500",
    category: "bg-blue-50 text-blue-700",
    faceChip: "bg-cyan-50 text-cyan-700",
    occasionChip: "bg-indigo-50 text-indigo-700",
  },
  "blue-light-rect": {
    card: "hover:shadow-indigo-950/30",
    selected: "border-indigo-500 ring-2 ring-indigo-500/20",
    media: "from-slate-950 via-indigo-950 to-teal-950",
    selectedBadge: "bg-indigo-500",
    category: "bg-indigo-50 text-indigo-700",
    faceChip: "bg-teal-50 text-teal-700",
    occasionChip: "bg-sky-50 text-sky-700",
  },
  "sunset-shield": {
    card: "hover:shadow-fuchsia-950/30",
    selected: "border-fuchsia-500 ring-2 ring-fuchsia-500/20",
    media: "from-slate-950 via-fuchsia-950 to-orange-950",
    selectedBadge: "bg-fuchsia-500",
    category: "bg-fuchsia-50 text-fuchsia-700",
    faceChip: "bg-orange-50 text-orange-700",
    occasionChip: "bg-violet-50 text-violet-700",
  },
  default: {
    card: "hover:shadow-orange-950/30",
    selected: "border-orange-500 ring-2 ring-orange-500/20",
    media: "from-slate-950 via-orange-950 to-amber-950",
    selectedBadge: "bg-orange-500",
    category: "bg-orange-50 text-orange-700",
    faceChip: "bg-slate-100 text-slate-700",
    occasionChip: "bg-fuchsia-50 text-fuchsia-700",
  },
};

export default function TryOnFrameGallery() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const setSelectedFrame = useTryOnStore((state) => state.setSelectedFrame);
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

  return (
    <section id="frame-library" className="w-full bg-slate-950 py-12 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-orange-700">
              Frame Library
            </p>
            <h3 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-white">
              Curated frames built for better try-on decisions
            </h3>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">
              Compare shape, fit, lens profile, and face-shape matches before
              jumping back into the live studio.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-white/5 p-2 shadow-sm">
            <LibraryStat value={frames.length} label="Frames" />
            <LibraryStat value="3D" label="Preview" />
            <LibraryStat value="AI" label="Matched" />
          </div>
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
            const accent = FRAME_ACCENTS[frame.id] ?? FRAME_ACCENTS.default;

            return (
              <article
                key={frame.id}
                className={`group flex min-h-[560px] flex-col overflow-hidden rounded-lg border bg-slate-900 shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-slate-800 hover:shadow-xl ${accent.card} ${
                  isSelected ? accent.selected : "border-white/10"
                }`}
              >
                <div className={`relative h-56 overflow-hidden bg-gradient-to-br ${accent.media}`}>
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.2),transparent_46%)]" />
                  <div className="pointer-events-none absolute inset-x-8 bottom-6 h-10 rounded-full bg-cyan-300/10 blur-2xl" />
                  {frame.glbSrc ? (
                    <model-viewer
                      src={frame.glbSrc}
                      auto-rotate
                      rotation-per-second="18deg"
                      camera-controls
                      interaction-prompt="none"
                      shadow-intensity="0.9"
                      exposure="1.08"
                      style={{
                        display: "block",
                        position: "relative",
                        zIndex: 1,
                        width: "100%",
                        height: "100%",
                        backgroundColor: "transparent",
                      }}
                    />
                  ) : (
                    <img
                      src={frame.previewSrc ?? frame.assetSrc}
                      alt={frame.name}
                      className="relative z-10 h-full w-full object-contain p-6 transition duration-300 group-hover:scale-[1.04]"
                    />
                  )}

                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${accent.category}`}>
                      {frame.category}
                    </span>
                    {isSelected && (
                      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm ${accent.selectedBadge}`}>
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
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {frame.styleFamily ?? "Custom Frame"}
                      </p>
                      <h4 className="mt-1 text-xl font-semibold tracking-tight text-white">
                        {frame.name}
                      </h4>
                    </div>
                    <p className="shrink-0 text-lg font-bold text-white">
                      {priceLabel}
                    </p>
                  </div>

                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-slate-300">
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
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                      <ScanFace size={14} />
                      Best face shapes
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {faceShapes.map((shape) => (
                        <span
                          key={shape}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${accent.faceChip}`}
                        >
                          {shape}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                      <Sparkles size={14} />
                      Recommended for
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {occasions.map((occasion) => (
                        <span
                          key={occasion}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${accent.occasionChip}`}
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
                          ? "bg-orange-500 text-white hover:bg-orange-600"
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
                          ? "cursor-pointer bg-gradient-to-br from-fuchsia-500 to-violet-600 text-white shadow-lg shadow-fuchsia-700/20 hover:from-fuchsia-600 hover:to-violet-700"
                          : "cursor-not-allowed bg-white/10 text-slate-500"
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

function LibraryStat({ value, label }) {
  return (
    <div className="min-w-20 rounded-md px-3 py-2 text-center">
      <p className="text-lg font-bold text-white">{value}</p>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
    </div>
  );
}

function DetailPill({ icon, label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-sm font-medium text-white">{value}</p>
    </div>
  );
}
