import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Download,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";

const PRO_TOOLS = [
  {
    title: "Fit presets",
    desc: "Save repeatable frame-size, bridge, and tilt settings for faster styling sessions.",
    Icon: SlidersHorizontal,
    tone: "bg-orange-500/15 text-orange-300",
  },
  {
    title: "Color grading",
    desc: "Preview editorial, retail, and high-contrast lighting moods for share-ready captures.",
    Icon: Palette,
    tone: "bg-fuchsia-500/15 text-fuchsia-300",
  },
  {
    title: "Session exports",
    desc: "Prepare try-on stills and comparison sets for stakeholders or client review.",
    Icon: Download,
    tone: "bg-cyan-500/15 text-cyan-300",
  },
  {
    title: "Decision analytics",
    desc: "Track shortlisted frames, match scores, and style direction across a session.",
    Icon: BarChart3,
    tone: "bg-violet-500/15 text-violet-300",
  },
];

const PIPELINE = [
  "Capture a live try-on",
  "Apply fit and lighting presets",
  "Compare AI-ranked alternatives",
  "Export a polished review set",
];

export default function ProFeaturesPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(217,70,239,0.24),transparent_28%),radial-gradient(circle_at_18%_70%,rgba(249,115,22,0.28),transparent_28%),linear-gradient(135deg,#020617_0%,#111827_58%,#312e81_100%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1fr_0.95fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
              <Wand2 size={14} />
              Pro Studio
            </div>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
              A sharper workspace for serious frame decisions.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
              Pro tools help teams turn live try-on sessions into repeatable,
              polished review workflows with fit presets, exports, and analytics.
            </p>
            <Link
              href="/virtual-try-on"
              className="mt-8 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
            >
              Open Studio
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/10 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur">
            <div className="rounded-lg bg-slate-950/70 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">Session pipeline</p>
                  <p className="mt-1 text-sm text-slate-400">From camera to client-ready shortlist</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500 text-white">
                  <Sparkles size={20} />
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {PIPELINE.map((step, index) => (
                  <div
                    key={step}
                    className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-sm font-bold">
                      {index + 1}
                    </span>
                    <span className="text-sm text-slate-200">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid gap-4 md:grid-cols-4">
            {PRO_TOOLS.map(({ title, desc, Icon, tone }) => (
              <div
                key={title}
                className="rounded-lg border border-white/10 bg-white/5 p-5 transition hover:-translate-y-1 hover:bg-white/10"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tone}`}>
                  <Icon size={20} />
                </div>
                <h2 className="mt-5 text-base font-semibold">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-slate-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <div className="rounded-lg border border-white/10 bg-white/5 p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-700">
                  Team Ready
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                  Designed for opticians, stylists, and product teams.
                </h2>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                <ShieldCheck size={20} className="text-cyan-300" />
                Browser-first camera workflow
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
