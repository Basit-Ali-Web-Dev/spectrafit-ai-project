"use client";

/* eslint-disable @next/next/no-img-element -- Recommendation cards use local SVG and generated model previews. */

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Brain,
  CheckCircle2,
  Eye,
  Gauge,
  Lightbulb,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { buildPersonalizedInsights } from "@/lib/aiInsights";
import { useTryOnStore } from "@/stores/useTryOnStore";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const RECOMMENDATION_SECTIONS = [
  {
    key: "perfectMatchItems",
    title: "Best Matches",
    eyebrow: "Face-fit ranking",
    desc: "Frames with the strongest blend of shape match, comfort prediction, style alignment, and live-fit stability.",
    Icon: Target,
    accent: "orange",
  },
  {
    key: "trendingItems",
    title: "Trending Now",
    eyebrow: "Market signal",
    desc: "High-energy styles from the current catalog that are scoring strongly on trend and product desirability.",
    Icon: TrendingUp,
    accent: "fuchsia",
  },
  {
    key: "similarStyleItems",
    title: "Similar Styles",
    eyebrow: "Near alternatives",
    desc: "Close options to your selected frame, ranked by shared silhouette, lens profile, occasion, and style vocabulary.",
    Icon: Sparkles,
    accent: "cyan",
  },
];

const SECTION_ACCENTS = {
  orange: {
    icon: "bg-orange-100 text-orange-700",
    badge: "bg-orange-50 text-orange-700 border-orange-100",
    score: "from-orange-500 to-amber-500",
    line: "bg-orange-500",
  },
  fuchsia: {
    icon: "bg-fuchsia-100 text-fuchsia-700",
    badge: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100",
    score: "from-fuchsia-500 to-violet-600",
    line: "bg-fuchsia-500",
  },
  cyan: {
    icon: "bg-cyan-100 text-cyan-700",
    badge: "bg-cyan-50 text-cyan-700 border-cyan-100",
    score: "from-cyan-500 to-blue-600",
    line: "bg-cyan-500",
  },
};

export default function PersonalizedAIInsights() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const setSelectedFrame = useTryOnStore((state) => state.setSelectedFrame);
  const adjustments = useTryOnStore((state) => state.adjustments);
  const analysis = useTryOnStore((state) => state.analysis);

  useEffect(() => {
    if (document.querySelector("script[data-model-viewer]")) return;

    const script = document.createElement("script");
    script.type = "module";
    script.src =
      "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
    script.dataset.modelViewer = "1";
    document.head.appendChild(script);
  }, []);

  const selectedFrame = useMemo(
    () => frames.find((frame) => frame.id === selectedFrameId) ?? frames[0],
    [frames, selectedFrameId]
  );

  const insights = useMemo(
    () =>
      buildPersonalizedInsights({
        frame: selectedFrame,
        frames,
        adjustments,
        analysis,
      }),
    [adjustments, analysis, frames, selectedFrame]
  );

  const measurementLabel = analysis?.hasFaceData
    ? "Live scan synced"
    : "Catalog intelligence mode";
  const lastMeasuredLabel = analysis?.measuredAt
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(analysis.measuredAt))
    : "No live scan yet";

  const selectedVisual = {
    ...selectedFrame,
    image: selectedFrame?.previewSrc ?? selectedFrame?.assetSrc,
    score: insights.perfectMatchScore,
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10 pt-10 pb-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(249,115,22,0.28),transparent_28%),radial-gradient(circle_at_20%_72%,rgba(34,211,238,0.14),transparent_30%),linear-gradient(135deg,#020617_0%,#111827_56%,#1e1b4b_100%)]" />
        <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-5 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200 shadow-sm backdrop-blur">
              <Brain size={14} />
              AI Style Intelligence
            </div>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
              Recommendations that name the exact frames worth trying.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
              SpectraFit analyzes the selected frame, catalog metadata, live
              fit adjustments, and face-shape signals to rank real products
              from the try-on library.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <HeroMetric
                Icon={Gauge}
                value={`${insights.perfectMatchScore}%`}
                label="Current match"
                tone="orange"
              />
              <HeroMetric
                Icon={BadgeCheck}
                value={insights.catalogSize}
                label="Frames analyzed"
                tone="cyan"
              />
              <HeroMetric
                Icon={ScanFace}
                value={insights.detectedFaceShape}
                label="Face profile"
                tone="fuchsia"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-lg border border-white/10 bg-white/10 p-4 shadow-2xl shadow-slate-950/40 backdrop-blur"
          >
            <div className="grid gap-4 sm:grid-cols-[0.9fr_1.1fr] sm:items-center">
              <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.2),transparent_46%),linear-gradient(135deg,#020617_0%,#172554_48%,#312e81_100%)] p-3">
                <div className="pointer-events-none absolute inset-x-8 bottom-8 h-10 rounded-full bg-cyan-300/10 blur-2xl" />
                <FrameVisual item={selectedVisual} className="h-56" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  Current frame
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                  {insights.selectedFrameName}
                </h2>
                <p className="mt-2 text-sm font-medium text-slate-300">
                  {insights.selectedFrameCategory} / {insights.selectedFrameFamily}
                </p>
                <div className="mt-5 flex items-center gap-4">
                  <ScoreDial score={insights.perfectMatchScore} />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {measurementLabel}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Last refresh: {lastMeasuredLabel}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {insights.bestStyles.slice(0, 3).map((style) => (
                    <span
                      key={style}
                      className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700"
                    >
                      {style}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-slate-950 py-10">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid gap-4 md:grid-cols-4">
            {insights.insightCards.map((item, index) => (
              <InsightScoreCard key={item.title} item={item} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-12">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-700">
                Recommendation Board
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                Real results from the current catalog
              </h2>
            </div>
            <Link
              href="/virtual-try-on"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800 active:scale-[0.98]"
            >
              Open Try-On Studio
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="space-y-8">
            {RECOMMENDATION_SECTIONS.map((section, index) => (
              <RecommendationSection
                key={section.key}
                section={section}
                items={insights[section.key]}
                index={index}
                onSelect={setSelectedFrame}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-12">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 lg:grid-cols-[0.95fr_1.05fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="rounded-lg border border-white/10 bg-white/5 p-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
                <ScanFace size={19} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  Face Shape Analysis
                </p>
                <h3 className="text-xl font-semibold text-white">
                  {insights.detectedFaceShape}
                </h3>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <SnapshotCard label="Best style families" value={insights.bestStyles.join(", ")} />
              <SnapshotCard label="Current family" value={insights.selectedFrameFamily} />
              <SnapshotCard
                label="Live fit"
                value={
                  analysis?.hasFaceData
                    ? `${analysis.symmetryScore}% symmetry, ${Math.abs(
                        analysis.tiltDegrees
                      )} deg tilt`
                    : "Waiting for camera scan"
                }
              />
              <SnapshotCard
                label="Manual tuning"
                value={`Size ${(adjustments.size ?? 1).toFixed(2)}x, rot ${
                  adjustments.rotation ?? 0
                } deg`}
              />
            </div>

            <div className="mt-5 rounded-lg border border-cyan-400/20 bg-cyan-400/10 p-4">
              <div className="flex gap-3">
                <ShieldCheck size={19} className="mt-0.5 text-cyan-700" />
                <p className="text-sm leading-6 text-slate-200">
                  {insights.faceShapeTip}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="rounded-lg border border-slate-200 bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 p-6 text-white shadow-xl shadow-slate-950/20"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white">
                <Lightbulb size={19} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
                  AI Styling Notes
                </p>
                <h3 className="text-xl font-semibold">Personalized takeaways</h3>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {insights.personalizedTips.map((tip, index) => (
                <div
                  key={tip}
                  className="flex gap-3 rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <CheckCircle2
                    size={18}
                    className={
                      index % 2 === 0 ? "mt-0.5 text-orange-300" : "mt-0.5 text-fuchsia-300"
                    }
                  />
                  <p className="text-sm leading-6 text-slate-200">{tip}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

function HeroMetric({ Icon, value, label, tone }) {
  const tones = {
    orange: "bg-orange-100 text-orange-700",
    cyan: "bg-cyan-100 text-cyan-700",
    fuchsia: "bg-fuchsia-100 text-fuchsia-700",
  };

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4 shadow-sm">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <p className="mt-4 text-xl font-bold text-white">{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
    </div>
  );
}

function ScoreDial({ score }) {
  return (
    <div
      className="grid h-20 w-20 shrink-0 place-items-center rounded-full p-1"
      style={{
        background: `conic-gradient(#f97316 0deg ${
          score * 2.15
        }deg, #e879f9 ${score * 2.15}deg ${
          score * 3.6
        }deg, #e2e8f0 ${score * 3.6}deg 360deg)`,
      }}
    >
      <div className="grid h-full w-full place-items-center rounded-full bg-white">
        <div className="text-center">
          <p className="text-lg font-bold text-slate-950">{score}%</p>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
            score
          </p>
        </div>
      </div>
    </div>
  );
}

function InsightScoreCard({ item, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className="flex min-h-[260px] flex-col rounded-lg border border-white/10 bg-white/5 p-5 shadow-sm transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
          <InsightIcon type={item.icon} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">{item.title}</p>
          <p className="mt-2 min-h-12 text-sm leading-5 text-slate-400">
            {item.desc}
          </p>
        </div>
      </div>
      <div className="mt-auto pt-6">
        <p className="mb-2 text-right text-lg font-bold text-white">{item.value}</p>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full rounded-full ${item.color}`} style={{ width: item.bar }} />
        </div>
      </div>
    </motion.div>
  );
}

function RecommendationSection({ section, items, index, onSelect }) {
  const accent = SECTION_ACCENTS[section.accent];
  const Icon = section.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-sm"
    >
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent.icon}`}>
            <Icon size={20} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              {section.eyebrow}
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              {section.title}
            </h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
              {section.desc}
            </p>
          </div>
        </div>
        <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${accent.badge}`}>
          {items.length} ranked
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item, itemIndex) => (
          <RecommendationCard
            key={item.id}
            item={item}
            index={itemIndex}
            accent={accent}
            onSelect={onSelect}
          />
        ))}
      </div>
    </motion.div>
  );
}

function RecommendationCard({ item, index, accent, onSelect }) {
  const priceLabel =
    typeof item.price === "number" ? moneyFormatter.format(item.price) : "Custom";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.35, delay: index * 0.06 }}
      className="group flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-white/10 bg-slate-900 transition hover:-translate-y-1 hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-950/20"
    >
      <div className="relative border-b border-white/10 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.2),transparent_46%),linear-gradient(135deg,#020617_0%,#172554_48%,#312e81_100%)]">
        <div className="pointer-events-none absolute inset-x-8 bottom-5 h-10 rounded-full bg-cyan-300/10 blur-2xl" />
        <FrameVisual item={item} className="h-44" />
        <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm">
          #{index + 1}
        </div>
        <div className={`absolute right-3 top-3 rounded-full bg-linear-to-r px-3 py-1 text-xs font-bold text-white shadow-sm ${accent.score}`}>
          {item.score}%
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
              {item.category}
            </p>
            <h4 className="mt-1 text-lg font-semibold leading-tight text-white">
              {item.name}
            </h4>
          </div>
          <p className="shrink-0 text-sm font-bold text-white">{priceLabel}</p>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
            {item.styleFamily}
          </span>
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
            {item.fit ?? "Balanced fit"}
          </span>
        </div>

        <p className="mt-4 min-h-16 text-sm leading-6 text-slate-400">
          {item.reason}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <MiniMetric value={`${item.matchScore}%`} label="match" />
          <MiniMetric value={`${item.trendScore}%`} label="trend" />
          <MiniMetric value={`${item.comfortScore}%`} label="comfort" />
        </div>

        <div className="mt-auto pt-6">
          <Link
            href="/virtual-try-on"
            onClick={() => onSelect(item.id)}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
          >
            <Eye size={17} />
            Try This Frame
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function FrameVisual({ item, className }) {
  if (item?.glbSrc) {
    return (
      <div className={`relative z-10 w-full ${className ?? "h-48"}`}>
        <model-viewer
          src={item.glbSrc}
          auto-rotate
          rotation-per-second="16deg"
          camera-controls
          interaction-prompt="none"
          shadow-intensity="0.9"
          exposure="1.05"
          style={{
            display: "block",
            position: "relative",
            zIndex: 1,
            width: "100%",
            height: "100%",
            backgroundColor: "transparent",
          }}
        />
      </div>
    );
  }

  return (
    <div className={`relative z-10 grid w-full place-items-center ${className ?? "h-48"}`}>
      <img
        src={item?.image}
        alt={item?.name ?? "Recommended frame"}
        className="h-full w-full object-contain p-6 transition duration-300 group-hover:scale-[1.04]"
      />
    </div>
  );
}

function MiniMetric({ value, label }) {
  return (
    <div className="rounded-lg bg-white/10 px-2 py-2">
      <p className="text-sm font-bold text-white">{value}</p>
      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
    </div>
  );
}

function SnapshotCard({ label, value }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold leading-5 text-white">{value}</p>
    </div>
  );
}

function InsightIcon({ type }) {
  if (type === "Face") {
    return <ScanFace size={18} className="text-orange-600" />;
  }

  if (type === "Trend") {
    return <TrendingUp size={18} className="text-cyan-600" />;
  }

  if (type === "Comfort") {
    return <ShieldCheck size={18} className="text-violet-600" />;
  }

  if (type === "Target") {
    return <Target size={18} className="text-fuchsia-600" />;
  }

  if (type === "Data") {
    return <BarChart3 size={18} className="text-blue-600" />;
  }

  if (type === "Energy") {
    return <Zap size={18} className="text-orange-600" />;
  }

  return <Star size={18} className="text-fuchsia-600" />;
}
