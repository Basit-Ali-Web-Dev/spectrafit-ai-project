"use client";

import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Copy,
  Heart,
  ImageDown,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";

const LOOKS = [
  {
    title: "Executive focus",
    frame: "Titan Browline",
    score: "94%",
    tone: "from-amber-500 to-orange-500",
  },
  {
    title: "Creative daywear",
    frame: "Muse Round Rose",
    score: "91%",
    tone: "from-fuchsia-500 to-violet-600",
  },
  {
    title: "Sport street",
    frame: "Pulse Neon Wrap",
    score: "93%",
    tone: "from-cyan-500 to-blue-600",
  },
];

const CHANNELS = [
  { label: "Copy style link", Icon: Copy },
  { label: "Send to stylist", Icon: Send },
  { label: "Export preview", Icon: ImageDown },
];

export default function ShareYourLook() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(249,115,22,0.32),transparent_28%),radial-gradient(circle_at_20%_70%,rgba(34,211,238,0.16),transparent_28%),linear-gradient(135deg,#020617_0%,#111827_55%,#1e1b4b_100%)]" />
        <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:54px_54px]" />

        <div className="relative mx-auto grid max-w-6xl gap-8 px-5 py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
              <Share2 size={14} />
              Social Studio
            </div>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
              Turn try-on sessions into shareable style decisions.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
              Save a look, compare feedback, and send the strongest frame
              direction to friends, stylists, or clients without leaving the
              SpectraFit flow.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/virtual-try-on"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
              >
                <Camera size={18} />
                Capture a Look
              </Link>
              <Link
                href="/ai-insights"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-[0.98]"
              >
                <Sparkles size={18} />
                Review Matches
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/10 p-4 shadow-2xl shadow-slate-950/40 backdrop-blur">
            <div className="rounded-lg border border-white/10 bg-slate-950/70 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">Share board</p>
                  <p className="mt-1 text-sm text-slate-400">Three saved looks ready for review</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-fuchsia-500 text-white">
                  <Users size={20} />
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {LOOKS.map((look) => (
                  <div
                    key={look.title}
                    className="rounded-lg border border-white/10 bg-white/5 p-4"
                  >
                    <div className={`h-24 rounded-lg bg-gradient-to-br ${look.tone}`} />
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{look.title}</p>
                        <p className="mt-1 text-sm text-slate-400">{look.frame}</p>
                      </div>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-cyan-200">
                        {look.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-12">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 md:grid-cols-3">
          {CHANNELS.map(({ label, Icon }) => (
            <button
              key={label}
              className="group flex min-h-24 cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/5 p-5 text-left transition hover:-translate-y-1 hover:bg-white/10"
            >
              <span className="flex items-center gap-3 text-sm font-semibold text-white">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/15 text-orange-300">
                  <Icon size={18} />
                </span>
                {label}
              </span>
              <ArrowRight size={17} className="text-slate-500 transition group-hover:text-white" />
            </button>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 bg-slate-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-700">
              Feedback Loop
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Make social feedback useful, not noisy.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <SocialMetric Icon={Heart} title="Preference voting" desc="Collect quick reactions on shortlisted frames." />
            <SocialMetric Icon={MessageCircle} title="Stylist notes" desc="Send context with each look so advice stays specific." />
            <SocialMetric Icon={Sparkles} title="AI recap" desc="Turn feedback into a clearer next-frame direction." />
          </div>
        </div>
      </section>
    </main>
  );
}

function SocialMetric({ Icon, title, desc }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:bg-white/10">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
        <Icon size={20} />
      </div>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
    </div>
  );
}
