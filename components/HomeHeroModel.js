"use client";

import { useEffect } from "react";

export default function HomeHeroModel() {
  useEffect(() => {
    if (document.querySelector("script[data-model-viewer]")) return;

    const script = document.createElement("script");
    script.type = "module";
    script.src =
      "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
    script.dataset.modelViewer = "1";
    document.head.appendChild(script);
  }, []);

  return (
    <model-viewer
      src="/models/spectra-ai-avatar.glb"
      auto-rotate
      rotation-per-second="12deg"
      camera-controls
      interaction-prompt="none"
      shadow-intensity="0.85"
      exposure="1.05"
      camera-orbit="20deg 76deg 3.2m"
      field-of-view="28deg"
      style={{
        width: "100%",
        height: "100%",
        background: "transparent",
      }}
    />
  );
}
