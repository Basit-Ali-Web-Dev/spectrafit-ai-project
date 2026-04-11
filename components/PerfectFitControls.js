"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  MoveHorizontal,
  MoveVertical,
  Rotate3D,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { FIT_PRESETS } from "@/lib/tryOnCatalog";
import { useTryOnStore } from "@/stores/useTryOnStore";

const CONTROLS = [
  {
    key: "size",
    label: "Size",
    Icon: SlidersHorizontal,
    min: 0.75,
    max: 1.35,
    step: 0.01,
    accentClass: "accent-cyan-500",
    formatValue: (value) => `${value.toFixed(2)}x`,
  },
  {
    key: "offsetX",
    label: "Horizontal",
    Icon: MoveHorizontal,
    min: -80,
    max: 80,
    step: 1,
    accentClass: "accent-orange-500",
    formatValue: (value) => `${Math.round(value)} px`,
  },
  {
    key: "offsetY",
    label: "Vertical",
    Icon: MoveVertical,
    min: -80,
    max: 80,
    step: 1,
    accentClass: "accent-purple-500",
    formatValue: (value) => `${Math.round(value)} px`,
  },
  {
    key: "rotation",
    label: "Rotation",
    Icon: Rotate3D,
    min: -20,
    max: 20,
    step: 0.5,
    accentClass: "accent-pink-500",
    formatValue: (value) => `${value.toFixed(1)}deg`,
  },
];

export default function PerfectFitControls() {
  const [open, setOpen] = useState(true);
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const adjustments = useTryOnStore((state) => state.adjustments);
  const setAdjustment = useTryOnStore((state) => state.setAdjustment);
  const resetAdjustments = useTryOnStore((state) => state.resetAdjustments);
  const applyFitPreset = useTryOnStore((state) => state.applyFitPreset);

  const selectedFrame = useMemo(
    () => frames.find((frame) => frame.id === selectedFrameId) ?? frames[0],
    [frames, selectedFrameId]
  );

  return (
    <section className="w-full bg-[#eef6f9] py-10">
      <div className="max-w-5xl mx-auto px-6">
        <div
          className="flex cursor-pointer items-center justify-between rounded-2xl bg-gradient-to-br from-[#2f3b46] to-[#1f2a33] px-6 py-5 shadow-xl"
          onClick={() => setOpen((value) => !value)}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500">
              <SlidersHorizontal className="text-black" />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white">
                Perfect Fit Controls
              </h3>
              <p className="text-sm text-gray-300">
                Fine-tune the live overlay after eye tracking locks in.
              </p>
            </div>
          </div>

          <ChevronDown
            className={`text-white transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35 }}
              className="overflow-hidden"
            >
              <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#2c3a45] to-[#1d2830] p-6 shadow-xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
                      Active Frame
                    </p>
                    <h4 className="mt-2 text-xl font-semibold text-white">
                      {selectedFrame?.name ?? "Select a frame"}
                    </h4>
                    <p className="mt-1 text-sm text-gray-300">
                      Tracking keeps the frame anchored to the eyes. These
                      sliders apply a manual offset on top.
                    </p>
                  </div>

                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      resetAdjustments();
                    }}
                    className="flex self-start items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-gray-200 hover:bg-white/20"
                  >
                    <RotateCcw size={16} />
                    Reset All
                  </button>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {CONTROLS.map((control) => (
                    <Slider
                      key={control.key}
                      control={control}
                      value={adjustments[control.key]}
                      onChange={(value) =>
                        setAdjustment(control.key, Number(value))
                      }
                    />
                  ))}
                </div>

                <div className="mt-8">
                  <p className="mb-3 text-gray-300">Quick Adjustments</p>

                  <div className="grid grid-cols-3 gap-4">
                    <PresetButton
                      active={adjustments.size === FIT_PRESETS.small}
                      onClick={() => applyFitPreset("small")}
                    >
                      Small Fit
                    </PresetButton>
                    <PresetButton
                      active={adjustments.size === FIT_PRESETS.normal}
                      onClick={() => applyFitPreset("normal")}
                    >
                      Normal Fit
                    </PresetButton>
                    <PresetButton
                      active={adjustments.size === FIT_PRESETS.large}
                      onClick={() => applyFitPreset("large")}
                    >
                      Large Fit
                    </PresetButton>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Slider({ control, value, onChange }) {
  const { Icon, label, min, max, step, accentClass, formatValue } = control;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-200">
          <Icon size={18} />
          {label}
        </div>
        <span className="rounded-md bg-black/30 px-3 py-1 text-sm text-white">
          {formatValue(value)}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-2 w-full rounded-full bg-white/10 ${accentClass}`}
      />
    </div>
  );
}

function PresetButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl py-3 transition ${
        active
          ? "bg-orange-500 font-semibold text-black"
          : "bg-white/10 text-white hover:bg-white/20"
      }`}
    >
      {children}
    </button>
  );
}
