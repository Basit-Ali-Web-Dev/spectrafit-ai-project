"use client";

/* eslint-disable @next/next/no-img-element -- Fallback uses local PNG previews. */

import { useEffect } from "react";
import { getProductById } from "@/lib/productCatalog";
import { TRY_ON_FRAMES } from "@/lib/tryOnCatalog";

const FRAME_MAP = Object.fromEntries(TRY_ON_FRAMES.map((f) => [f.id, f]));

// Renders a still 3D model snapshot via <model-viewer> when the product has
// a glb file in TRY_ON_FRAMES, otherwise falls back to a flat PNG.
// Wrap in a sized container — this fills its parent.
export default function FrameThumbnail({
  productId,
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
  const glbSrc = frame?.glbSrc;
  const fallback = imageFallback || product?.image || frame?.previewSrc;
  const altText = alt || product?.name || frame?.name || "Frame preview";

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

  return (
    <img
      src={fallback}
      alt={altText}
      className={`h-full w-full object-contain ${className}`}
    />
  );
}
