"use client";

/* eslint-disable @next/next/no-img-element -- Fallback uses local PNG previews. */

import { useEffect, useState } from "react";
import { Glasses } from "lucide-react";
import { getProductById } from "@/lib/productCatalog";
import { TRY_ON_FRAMES } from "@/lib/tryOnCatalog";

const FRAME_MAP = Object.fromEntries(TRY_ON_FRAMES.map((f) => [f.id, f]));

// Renders a still 3D model snapshot via <model-viewer> when the product has
// a glb file in TRY_ON_FRAMES, otherwise falls back to a flat PNG. If the
// PNG itself 404s (legacy products with stale image paths), shows a styled
// placeholder rather than the browser's broken-image icon.
// Wrap in a sized container — this fills its parent.
export default function FrameThumbnail({
  productId,
  glbSrc: glbSrcProp,
  imageFallback,
  alt,
  className = "",
  background = "transparent",
}) {
  useEffect(() => {
    if (document.querySelector("script[data-model-viewer]")) return;
    const script = document.createElement("script");
    script.type = "module";
    script.src =
      "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
    script.dataset.modelViewer = "1";
    document.head.appendChild(script);
  }, []);

  const frame = FRAME_MAP[productId];
  const product = getProductById(productId);
  // Explicit prop wins (lets admin-created products without TRY_ON_FRAMES
  // entries still render in 3D when they have an uploaded glb).
  const glbSrc = glbSrcProp ?? frame?.glbSrc;
  const fallback = imageFallback || product?.image || frame?.previewSrc;
  const altText = alt || product?.name || frame?.name || "Frame preview";

  const [imgFailed, setImgFailed] = useState(false);

  if (glbSrc) {
    return (
      <div
        className={`relative h-full w-full overflow-hidden ${className}`}
        style={{ background }}
      >
        <model-viewer
          src={glbSrc}
          interaction-prompt="none"
          disable-zoom
          disable-pan
          disable-tap
          shadow-intensity="0.4"
          exposure="1.2"
          field-of-view="22deg"
          camera-orbit="0deg 78deg auto"
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            backgroundColor: "transparent",
            pointerEvents: "none",
          }}
        />
      </div>
    );
  }

  if (!fallback || imgFailed) {
    return <Placeholder name={altText} className={className} />;
  }

  return (
    <img
      src={fallback}
      alt={altText}
      onError={() => setImgFailed(true)}
      className={`h-full w-full object-contain ${className}`}
    />
  );
}

function Placeholder({ name, className }) {
  const initials = (name || "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 ${className}`}
      aria-label={name}
    >
      <div className="flex flex-col items-center gap-0.5 text-slate-500">
        <Glasses size={20} />
        <span className="text-[9px] font-bold uppercase tracking-[0.14em]">
          {initials}
        </span>
      </div>
    </div>
  );
}
