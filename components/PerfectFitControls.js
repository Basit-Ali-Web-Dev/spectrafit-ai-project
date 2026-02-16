"use client";

import { useState } from "react";
import {
  SlidersHorizontal,
  RotateCcw,
  MoveHorizontal,
  MoveVertical,
  Rotate3D,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PerfectFitControls() {
  const [open, setOpen] = useState(false);

  return (
    /* 🔹 PECHAY KA BACKGROUND */
    <section className="w-full bg-[#eef6f9] py-10">
      <div className="max-w-5xl mx-auto px-6">

        {/* 🔲 BLACK HEADER BOX */}
        <div
          className="flex items-center justify-between px-6 py-5 rounded-2xl
          bg-gradient-to-br from-[#2f3b46] to-[#1f2a33]
          shadow-xl cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center">
              <SlidersHorizontal className="text-black" />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-white">
                Perfect Fit Controls
              </h3>
              <p className="text-sm text-gray-300">
                Fine-tune your glasses position
              </p>
            </div>
          </div>

          <ChevronDown
            className={`text-white transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>

        {/* 🔽 EXPANDABLE BLACK PANEL */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35 }}
              className="overflow-hidden"
            >
              <div
                className="mt-4 p-6 rounded-2xl
                bg-gradient-to-br from-[#2c3a45] to-[#1d2830]
                shadow-xl"
              >
                {/* Reset */}
                <div className="flex justify-end mb-4">
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-gray-200 hover:bg-white/20">
                    <RotateCcw size={16} />
                    Reset All
                  </button>
                </div>

                {/* Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Slider icon={<SlidersHorizontal />} label="Size" color="bg-cyan-400" />
                  <Slider icon={<MoveHorizontal />} label="Horizontal" color="bg-orange-400" />
                  <Slider icon={<MoveVertical />} label="Vertical" color="bg-purple-400" />
                  <Slider icon={<Rotate3D />} label="Rotation" color="bg-pink-400" />
                </div>

                {/* Quick Adjustments */}
                <div className="mt-8">
                  <p className="text-gray-300 mb-3">⚡ Quick Adjustments</p>

                  <div className="grid grid-cols-3 gap-4">
                    <button className="py-3 rounded-xl bg-cyan-500/80 text-white">
                      Small Fit
                    </button>
                    <button className="py-3 rounded-xl bg-orange-500 text-black font-semibold">
                      Normal Fit
                    </button>
                    <button className="py-3 rounded-xl bg-purple-500/80 text-white">
                      Large Fit
                    </button>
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

function Slider({ icon, label, color }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-gray-200">
          {icon}
          {label}
        </div>
        <span className="px-3 py-1 text-sm bg-black/30 rounded-md text-white">
          0.00
        </span>
      </div>

      <div className="h-2 rounded-full bg-white/10 relative">
        <div className={`h-2 rounded-full w-1/2 ${color}`} />
        <div className="w-4 h-4 bg-white rounded-full absolute -top-1 left-1/2 -translate-x-1/2 shadow-lg" />
      </div>
    </div>
  );
}
