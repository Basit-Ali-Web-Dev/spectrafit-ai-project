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
    label: "Scale",
    Icon: SlidersHorizontal,
    min: 0.75,
    max: 1.35,
    step: 0.01,
    formatValue: (value) => `${value.toFixed(2)}x`,
    tone: "text-orange-700",
    accent: "accent-orange-500",
    trackColor: "#f97316",
  },
  {
    key: "offsetX",
    label: "Horizontal",
    Icon: MoveHorizontal,
    min: -80,
    max: 80,
    step: 1,
    formatValue: (value) => `${Math.round(value)} px`,
    tone: "text-sky-700",
    accent: "accent-sky-500",
    trackColor: "#0ea5e9",
  },
  {
    key: "offsetY",
    label: "Vertical",
    Icon: MoveVertical,
    min: -80,
    max: 80,
    step: 1,
    formatValue: (value) => `${Math.round(value)} px`,
    tone: "text-fuchsia-700",
    accent: "accent-fuchsia-500",
    trackColor: "#d946ef",
  },
  {
    key: "rotation",
    label: "Rotation",
    Icon: Rotate3D,
    min: -20,
    max: 20,
    step: 0.5,
    formatValue: (value) => `${value.toFixed(1)}deg`,
    tone: "text-violet-700",
    accent: "accent-violet-500",
    trackColor: "#8b5cf6",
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
    <section className="w-full bg-slate-950 py-8 text-white">
      <div className="mx-auto max-w-6xl px-5">
        <div className="overflow-hidden rounded-lg border border-white/10 bg-slate-900 shadow-xl shadow-slate-950/30">
          <button
            className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-white/5"
            onClick={() => setOpen((value) => !value)}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-300">
                <SlidersHorizontal size={23} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">
                  Fit Control Dock
                </p>
                <h3 className="mt-1 text-xl font-semibold text-white">
                  {selectedFrame?.name ?? "Selected frame"}
                </h3>
              </div>
            </div>

            <ChevronDown
              className={`shrink-0 text-slate-400 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="border-t border-white/10 p-5">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

                  <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                        Fit presets
                      </p>
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        <PresetButton
                          active={adjustments.size === FIT_PRESETS.small}
                          onClick={() => applyFitPreset("small")}
                        >
                          Small
                        </PresetButton>
                        <PresetButton
                          active={adjustments.size === FIT_PRESETS.normal}
                          onClick={() => applyFitPreset("normal")}
                        >
                          Normal
                        </PresetButton>
                        <PresetButton
                          active={adjustments.size === FIT_PRESETS.large}
                          onClick={() => applyFitPreset("large")}
                        >
                          Wide
                        </PresetButton>
                      </div>
                    </div>

                    <button
                      onClick={resetAdjustments}
                      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-[0.98]"
                    >
                      <RotateCcw size={16} />
                      Reset Fit
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Slider({ control, value, onChange }) {
  const { Icon, label, min, max, step, formatValue, tone, accent, trackColor } = control;
  const progress = ((Number(value) - min) / (max - min)) * 100;

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-semibold text-slate-100">
          <Icon size={18} className={tone} />
          {label}
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-slate-100 shadow-sm">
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
        style={{
          "--range-color": trackColor,
          "--range-progress": `${progress}%`,
        }}
        className={`spectra-range h-2 w-full cursor-pointer ${accent}`}
      />
    </div>
  );
}

function PresetButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`min-h-10 cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition active:scale-[0.98] ${
        active
          ? "bg-orange-500 text-white shadow-lg shadow-orange-700/20"
          : "border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
      }`}
    >
      {children}
    </button>
  );
}
