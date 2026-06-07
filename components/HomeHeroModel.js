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
      src="/models/spectra-ai-avatar.glb?v=2"
      auto-rotate
      rotation-per-second="12deg"
      camera-controls
      interaction-prompt="none"
      shadow-intensity="0.85"
      exposure="1.05"
      camera-orbit="8deg 78deg 6.1m"
      field-of-view="27deg"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        background: "transparent",
      }}
    />
  );
}
