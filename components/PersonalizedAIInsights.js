"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Brain,
  Lightbulb,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { buildPersonalizedInsights } from "@/lib/aiInsights";
import { useTryOnStore } from "@/stores/useTryOnStore";

export default function PersonalizedAIInsights() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const adjustments = useTryOnStore((state) => state.adjustments);
  const analysis = useTryOnStore((state) => state.analysis);

  const selectedFrame = useMemo(
    () => frames.find((frame) => frame.id === selectedFrameId) ?? frames[0],
    [frames, selectedFrameId]
  );

  const insights = useMemo(
    () =>
      buildPersonalizedInsights({
        frame: selectedFrame,
        adjustments,
        analysis,
      }),
    [adjustments, analysis, selectedFrame]
  );

  const cardEffect =
    "transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]";
  const measurementLabel = analysis?.hasFaceData
    ? "Synced from live virtual try-on"
    : "Using selected frame and fit controls";
  const lastMeasuredLabel = analysis?.measuredAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(analysis.measuredAt))
    : "No live scan captured yet";

  return (
    <div className="min-h-screen bg-[#eaf1f6] flex justify-center py-16 px-4">
      <div className="w-full max-w-6xl rounded-2xl bg-linear-to-br from-[#1e2a36] to-[#223645] shadow-2xl p-8 text-white">
        <div className="flex flex-col gap-6 mb-8 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-400 text-black">
              <Brain size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">AI Style Insights</h2>
              <p className="text-sm text-gray-300">{measurementLabel}</p>
              <p className="mt-1 text-xs text-gray-400">
                Current frame: {insights.selectedFrameName} ·{" "}
                {insights.selectedFrameCategory}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-200">
            <p className="font-medium text-white">Last insight refresh</p>
            <p className="mt-1 text-gray-300">{lastMeasuredLabel}</p>
          </div>
        </div>

        <div
          className={`mb-8 rounded-xl bg-linear-to-r from-[#244b3e] to-[#2f6b56] p-8 text-center ${cardEffect}`}
        >
          <h1 className="text-4xl font-bold text-green-400">
            {insights.perfectMatchScore}%
          </h1>
          <p className="mt-2 text-sm text-gray-200">AI Perfect Match Score</p>
          <p className="mt-1 text-xs text-gray-300">
            Personalized from your try-on frame, fit controls, and live face
            tracking data
          </p>
        </div>

        <div className="mb-10 grid gap-6 md:grid-cols-2">
          {insights.insightCards.map((item) => (
            <InsightCard
              key={item.title}
              title={item.title}
              desc={item.desc}
              value={item.value}
              bar={item.bar}
              color={item.color}
              icon={item.icon}
            />
          ))}
        </div>

        <h3 className="mb-4 flex items-center gap-3 text-lg font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400">
            <Sparkles size={18} />
          </span>
          AI Recommendations
        </h3>

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {insights.recommendationStats.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-4 rounded-xl bg-white/5 p-6 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                <RecommendationIcon type={item.icon} />
              </div>

              <div>
                <p className="text-2xl font-bold text-sky-400">{item.num}</p>
                <p className="text-sm text-gray-300">{item.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div
          className={`rounded-xl bg-linear-to-r from-[#5a4a2c] to-[#6b5b35] p-6 ${cardEffect}`}
        >
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400/20 text-yellow-300">
              <Lightbulb size={18} />
            </div>
            <h3 className="font-semibold">AI Personalized Tips</h3>
          </div>

          <ul className="list-disc list-inside space-y-2 pl-1 text-sm text-gray-200">
            {insights.personalizedTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        <div
          className={`mt-10 rounded-xl bg-white/5 p-6 backdrop-blur-md ${cardEffect}`}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400">
                <ScanFace size={18} />
              </div>
              <h3 className="text-lg font-semibold">Face Shape Analysis</h3>
            </div>

            {!analysis?.hasFaceData && (
              <Link
                href="/virtual-try-on"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-400"
              >
                Capture Live Scan
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          <div className="mt-6 mb-4 grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-400">Detected Shape</p>
              <p className="mt-1 text-base font-semibold">
                {insights.detectedFaceShape}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Best Styles</p>
              <p className="mt-1 text-base font-semibold">
                {insights.bestStyles.join(", ")}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Current Frame Family</p>
              <p className="mt-1 text-base font-semibold">
                {insights.selectedFrameFamily}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Live Fit Snapshot</p>
              <p className="mt-1 text-base font-semibold">
                {analysis?.hasFaceData
                  ? `${analysis.symmetryScore}% symmetry · ${Math.abs(
                      analysis.tiltDegrees
                    )}° tilt`
                  : "Waiting for a live try-on scan"}
              </p>
            </div>
          </div>

          <div className="mb-4 grid gap-4 md:grid-cols-3">
            <SnapshotCard
              label="Size"
              value={`${(adjustments.size ?? 1).toFixed(2)}x`}
            />
            <SnapshotCard
              label="Position"
              value={`X ${adjustments.offsetX}px · Y ${adjustments.offsetY}px`}
            />
            <SnapshotCard
              label="Rotation"
              value={`${adjustments.rotation}°`}
            />
          </div>

          <div className="mt-4 rounded-lg border border-sky-500/20 bg-sky-500/10 p-4 text-sm text-gray-200">
            <div className="flex items-start gap-3">
              <ShieldCheck size={18} className="mt-0.5 text-sky-300" />
              <div>
                <p className="font-semibold text-white">AI Tip</p>
                <p className="mt-1">{insights.faceShapeTip}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InsightCard({ title, desc, value, bar, color, icon }) {
  return (
    <div className="rounded-xl bg-white/5 p-6 backdrop-blur-md transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
          <InsightIcon type={icon} />
        </div>

        <div className="flex-1">
          <h3 className="mb-2 font-semibold">{title}</h3>
          <p className="mb-3 text-sm text-gray-300">{desc}</p>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className={`h-full ${color}`} style={{ width: bar }}></div>
          </div>
          <p className="mt-2 text-right text-sm">{value}</p>
        </div>
      </div>
    </div>
  );
}

function SnapshotCard({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}

function InsightIcon({ type }) {
  if (type === "Face") {
    return <ScanFace size={18} className="text-green-300" />;
  }

  if (type === "Trend") {
    return <TrendingUp size={18} className="text-sky-300" />;
  }

  if (type === "Comfort") {
    return <ShieldCheck size={18} className="text-orange-300" />;
  }

  return <Target size={18} className="text-pink-300" />;
}

function RecommendationIcon({ type }) {
  if (type === "Style") {
    return <Sparkles size={18} className="text-sky-300" />;
  }

  if (type === "Trend") {
    return <TrendingUp size={18} className="text-sky-300" />;
  }

  return <Target size={18} className="text-sky-300" />;
}
