"use client";

/* eslint-disable @next/next/no-img-element -- Fallbacks use local frame previews when a GLB is unavailable. */

import { useEffect } from "react";

export default function FrameModelPreview({
  glbSrc,
  imageSrc,
  alt,
  className = "h-full w-full",
  rotationSpeed = "16deg",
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

  if (glbSrc) {
    return (
      <model-viewer
        src={glbSrc}
        auto-rotate
        rotation-per-second={rotationSpeed}
        camera-controls
        interaction-prompt="none"
        shadow-intensity="0.95"
        exposure="1.18"
        style={{
          display: "block",
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          backgroundColor: "transparent",
        }}
        className={className}
      />
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={`relative z-10 h-full w-full object-contain p-5 transition duration-300 group-hover:scale-[1.04] ${className}`}
    />
  );
}
