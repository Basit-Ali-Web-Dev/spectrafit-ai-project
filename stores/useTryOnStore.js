"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  DEFAULT_TRY_ON_ADJUSTMENTS,
  DEFAULT_TRY_ON_FRAME_ID,
  FIT_PRESETS,
  TRY_ON_FRAMES,
} from "@/lib/tryOnCatalog";

function cloneDefaultAdjustments() {
  return {
    ...DEFAULT_TRY_ON_ADJUSTMENTS,
  };
}

function createDefaultAnalysis() {
  return {
    hasFaceData: false,
    faceShape: "Balanced",
    symmetryScore: 0,
    tiltDegrees: 0,
    measuredAt: null,
  };
}

export const useTryOnStore = create(
  persist(
    (set) => ({
      frames: TRY_ON_FRAMES,
      selectedFrameId: DEFAULT_TRY_ON_FRAME_ID,
      adjustments: cloneDefaultAdjustments(),
      analysis: createDefaultAnalysis(),
      uploadedGlasses: null, // {blob, url, width, height, maskPreview}
      uploadProgress: 0, // 0-100
      setSelectedFrame: (frameId) =>
        set((state) => {
          const exists = state.frames.some((frame) => frame.id === frameId);

          if (!exists) {
            return state;
          }

          return {
            selectedFrameId: frameId,
          };
        }),
      setAdjustment: (key, value) =>
        set((state) => ({
          adjustments: {
            ...state.adjustments,
            [key]: value,
          },
        })),
      applyFitPreset: (preset) =>
        set((state) => {
          const size = FIT_PRESETS[preset];

          if (!size) {
            return state;
          }

          return {
            adjustments: {
              ...state.adjustments,
              size,
            },
          };
        }),
      resetAdjustments: () =>
        set({
          adjustments: cloneDefaultAdjustments(),
        }),
      setAnalysis: (nextAnalysis) =>
        set((state) => ({
          analysis: {
            ...state.analysis,
            ...nextAnalysis,
          },
        })),
      clearAnalysis: () =>
        set({
          analysis: createDefaultAnalysis(),
        }),
      addCustomFrame: (file) => {
        if (!file) {
          return;
        }

        const assetSrc = URL.createObjectURL(file);
        const baseName = file.name.replace(/\.[^/.]+$/, "").trim();
        const frameId = `custom-${Date.now()}`;

        set((state) => ({
          frames: [
            {
              id: frameId,
              name: baseName || "Custom Frame",
              category: "Custom",
              price: null,
              description:
                "Uploaded from your device for live preview in the try-on camera.",
              assetSrc,
              previewSrc: assetSrc,
              previewTone: "from-cyan-100 via-white to-indigo-100",
              accentTone: "text-cyan-700",
              frameWidthMultiplier: 2.32,
              verticalOffsetMultiplier: 0.12,
              frameWidth: 0.135,
              frameHeight: 0.048,
              tag: "Custom upload",
              isCustom: true,
            },
            ...state.frames,
          ],
          selectedFrameId: frameId,
        }));
      },
      setUploadedGlasses: (glassesData) =>
        set({
          uploadedGlasses: glassesData, // {blob, url, width, height, maskPreview}
        }),
      setUploadProgress: (progress) =>
        set({
          uploadProgress: Math.min(100, Math.max(0, progress)),
        }),
      clearUploadedGlasses: () =>
        set({
          uploadedGlasses: null,
          uploadProgress: 0,
        }),
    }),
    {
      name: "spectrafit-try-on",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedFrameId: state.selectedFrameId,
        adjustments: state.adjustments,
        analysis: state.analysis,
      }),
    }
  )
);
