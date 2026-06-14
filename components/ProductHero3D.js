"use client";

import FrameModelPreview from "./FrameModelPreview";
import FrameThumbnail from "./FrameThumbnail";

// Big hero rendering for the product detail page. Uses FrameModelPreview
// (auto-rotate, full 3D controls) when a glb is available; otherwise
// falls back to the still FrameThumbnail. The viewer fills its parent.
export default function ProductHero3D({ product }) {
  if (product.glbSrc) {
    return (
      <FrameModelPreview
        glbSrc={product.glbSrc}
        imageSrc={product.previewSrc ?? product.assetSrc}
        alt={product.name}
      />
    );
  }
  return (
    <FrameThumbnail
      productId={product.slug}
      imageFallback={product.previewSrc ?? product.assetSrc}
      alt={product.name}
    />
  );
}
