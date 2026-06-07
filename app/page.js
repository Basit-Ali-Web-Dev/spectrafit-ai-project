import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Brain,
  Camera,
  CheckCircle2,
  Eye,
  Layers,
  LockKeyhole,
  ScanFace,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  Zap,
} from "lucide-react";
import HomeHeroModel from "@/components/HomeHeroModel";
import FrameModelPreview from "@/components/FrameModelPreview";
import { TRY_ON_FRAMES } from "@/lib/tryOnCatalog";

const FEATURED_FRAMES = TRY_ON_FRAMES.filter((frame) =>
  ["aviator-air", "wayfarer-core", "crystal-clear", "titan-browline"].includes(
    frame.id
  )
);

const AUDIENCES = [
  "Optical retail",
  "DTC eyewear",
  "Style consultation",
  "Frame prototyping",
  "Premium sunwear",
];

const METRICS = [
  {
    value: "12",
    label: "Curated styles",
    detail: "Optical, sun, fashion, and performance frames",
    Icon: BadgeCheck,
    tone: "bg-orange-100 text-orange-700",
  },
  {
    value: "Live",
    label: "Face-aware fitting",
    detail: "Sizing and alignment respond to the wearer",
    Icon: ScanFace,
    tone: "bg-cyan-100 text-cyan-700",
  },
  {
    value: "AI",
    label: "Personal ranking",
    detail: "Match, comfort, trend, and similar-style signals",
    Icon: Brain,
    tone: "bg-fuchsia-100 text-fuchsia-700",
  },
  {
    value: "Private",
    label: "Camera flow",
    detail: "Designed for local, browser-first try-on sessions",
    Icon: ShieldCheck,
    tone: "bg-violet-100 text-violet-700",
  },
];

const EXPERIENCE = [
  {
    title: "Live fit studio",
    desc: "Frames track the face in real time, with clear manual controls for size, position, and rotation.",
    Icon: Camera,
    tone: "bg-orange-50 text-orange-700",
  },
  {
    title: "Personal style intelligence",
    desc: "The insights view shows the exact frames that match the wearer, not vague recommendation counts.",
    Icon: TrendingUp,
    tone: "bg-fuchsia-50 text-fuchsia-700",
  },
  {
    title: "Custom frame trials",
    desc: "Uploaded eyewear images can be prepared for transparent try-on, useful for personal frames and prototypes.",
    Icon: Layers,
    tone: "bg-cyan-50 text-cyan-700",
  },
  {
    title: "Confident purchase flow",
    desc: "Shortlist, compare, and add frames to the cart without losing the current styling context.",
    Icon: CheckCircle2,
    tone: "bg-violet-50 text-violet-700",
  },
];

const STEPS = [
  {
    title: "Scan",
    desc: "Start the camera and let the studio anchor the frame to the face.",
    Icon: ScanFace,
  },
  {
    title: "Refine",
    desc: "Adjust the fit until the glasses sit naturally across the bridge and eyes.",
    Icon: SlidersHorizontal,
  },
  {
    title: "Decide",
    desc: "Use ranked recommendations to compare the strongest next options.",
    Icon: Eye,
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The try-on flow feels instant, and the recommendations actually point to frames I would compare in a store.",
    name: "Nadia K.",
    role: "Online eyewear buyer",
  },
  {
    quote:
      "The fit controls make the result feel believable. It is much easier to explain why one frame works better.",
    name: "Marcus L.",
    role: "Optical retail lead",
  },
  {
    quote:
      "The insights page turns frame choice into a clear shortlist instead of a long product grid.",
    name: "Priya S.",
    role: "Style consultant",
  },
];

const FAQS = [
  {
    q: "Can I use the camera try-on from the browser?",
    a: "Yes. The studio is designed for modern browser camera sessions on desktop and mobile devices.",
  },
  {
    q: "Does the app show actual frame recommendations?",
    a: "Yes. The insights page ranks named frames from the current catalog for best matches, trends, and similar styles.",
  },
  {
    q: "Can shoppers try their own glasses image?",
    a: "Yes. Custom uploads can be prepared as transparent eyewear overlays for the try-on stage.",
  },
  {
    q: "Is this ready for an eyewear shopping flow?",
    a: "The core flow is built around trying frames, comparing recommendations, and moving selected frames into the cart.",
  },
];

export default function HomePage() {
  return (
    <main className="overflow-x-hidden bg-slate-950 text-white">
      <section className="relative isolate min-h-[calc(100vh-74px)] overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(249,115,22,0.35),transparent_28%),radial-gradient(circle_at_88%_70%,rgba(217,70,239,0.22),transparent_26%),linear-gradient(135deg,#020617_0%,#111827_48%,#172554_100%)]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:56px_56px]" />

        <div className="relative mx-auto grid min-h-[calc(100vh-74px)] max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200 shadow-sm backdrop-blur">
              <Sparkles size={14} />
              SpectraFit AI
            </div>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
              Virtual eyewear fitting with a sharper sense of style.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300">
              Try frames live, refine the fit, and move from a crowded catalog
              to a confident shortlist built around the wearer.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/virtual-try-on"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98]"
              >
                <Camera size={18} />
                Start Try-On
              </Link>
              <Link
                href="/ai-insights"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/15 active:scale-[0.98]"
              >
                <Brain size={18} />
                View Recommendations
              </Link>
            </div>
          </div>

          <div className="relative min-h-[360px] lg:min-h-[500px]">
            <div className="absolute inset-0 rounded-full bg-orange-500/20 blur-3xl" />
            <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] max-w-[86vw] -translate-x-1/2 -translate-y-1/2 lg:h-[460px] lg:w-[460px]">
              <HomeHeroModel />
            </div>

            <div className="absolute right-0 top-8 hidden w-52 rounded-lg border border-white/10 bg-white/10 p-4 text-sm text-white shadow-xl backdrop-blur md:block">
              <p className="font-semibold">Fit signal</p>
              <div className="mt-3 h-2 rounded-full bg-white/15">
                <div className="h-full w-[86%] rounded-full bg-cyan-400" />
              </div>
              <p className="mt-2 text-xs text-slate-300">Bridge and eye-line alignment</p>
            </div>

            <div className="absolute bottom-8 left-0 hidden w-56 rounded-lg border border-white/10 bg-white/10 p-4 text-sm text-white shadow-xl backdrop-blur md:block">
              <p className="font-semibold">Recommendation pulse</p>
              <div className="mt-3 flex gap-1">
                <span className="h-9 flex-1 rounded bg-orange-400" />
                <span className="h-14 flex-1 rounded bg-fuchsia-400" />
                <span className="h-11 flex-1 rounded bg-cyan-400" />
                <span className="h-16 flex-1 rounded bg-violet-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-slate-950 py-8">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Built for modern eyewear journeys
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {AUDIENCES.map((audience) => (
              <span
                key={audience}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200"
              >
                {audience}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-12">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid gap-4 md:grid-cols-4">
            {METRICS.map(({ value, label, detail, Icon, tone }) => (
              <div
                key={label}
                className="rounded-lg border border-white/10 bg-white/5 p-5 shadow-sm transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
                  <Icon size={18} />
                </div>
                <p className="mt-4 text-2xl font-bold text-white">{value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-100">{label}</p>
                <p className="mt-2 text-sm leading-5 text-slate-400">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="bg-slate-900 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-700">
                Studio Experience
              </p>
              <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-white">
                A premium fitting flow for modern eyewear shoppers.
              </h2>
            </div>
            <Link
              href="/virtual-try-on"
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
            >
              Enter studio
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {EXPERIENCE.map(({ title, desc, Icon, tone }) => (
              <div
                key={title}
                className="rounded-lg border border-white/10 bg-white/5 p-5 transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tone}`}>
                  <Icon size={20} />
                </div>
                <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">
              Featured Collection
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              Start with frames that reveal different style directions.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {FEATURED_FRAMES.map((frame) => (
              <Link
                key={frame.id}
                href="/virtual-try-on"
                className="group overflow-hidden rounded-lg border border-white/10 bg-white/5 transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20"
              >
                <div className="relative h-44 overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.18),transparent_45%),linear-gradient(135deg,#020617_0%,#111827_52%,#1e293b_100%)]">
                  <div className="pointer-events-none absolute inset-x-8 bottom-5 h-10 rounded-full bg-cyan-300/10 blur-2xl" />
                  <FrameModelPreview
                    glbSrc={frame.glbSrc}
                    imageSrc={frame.previewSrc ?? frame.assetSrc}
                    alt={frame.name}
                    rotationSpeed="18deg"
                  />
                  <span className="absolute bottom-4 right-4 z-10 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/10">
                    3D preview
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                    {frame.category}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-white">
                    {frame.name}
                  </h3>
                  <p className="mt-2 text-sm leading-5 text-slate-400">
                    {frame.tag}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-slate-900 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">
              From First Look To Shortlist
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              A simple path with a high-quality finish.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {STEPS.map(({ title, desc, Icon }) => (
              <div
                key={title}
                className="rounded-lg border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
                  <Icon size={20} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="bg-slate-950 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-700">
                Customer Stories
              </p>
              <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-white">
                Clearer decisions for shoppers and style teams.
              </h2>
            </div>
            <div className="flex gap-1 text-amber-400">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} size={18} fill="currentColor" />
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm transition hover:-translate-y-1 hover:bg-white/10 hover:shadow-xl hover:shadow-slate-950/20"
              >
                <blockquote className="text-sm leading-6 text-slate-300">
                  {`"${item.quote}"`}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-orange-100 text-sm font-bold text-orange-700">
                    {item.name.slice(0, 1)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="bg-slate-900 py-14">
        <div className="mx-auto max-w-5xl px-5">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">
              Questions
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              What shoppers and teams usually ask first.
            </h2>
          </div>

          <div className="grid gap-3">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-lg border border-white/10 bg-white/5 p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-fuchsia-50 text-fuchsia-700">
                    <LockKeyhole size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white">{item.q}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{item.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="rounded-lg border border-slate-200 bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 p-8 text-white shadow-xl shadow-slate-950/20 md:p-10">
            <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
                  <Zap size={14} />
                  Ready to fit
                </div>
                <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight">
                  Give every frame a real chance before it reaches the cart.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                  Move from live try-on to AI recommendations with a flow that
                  feels focused, polished, and ready for serious eyewear shopping.
                </p>
              </div>
              <Link
                href="/virtual-try-on"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
              >
                Launch Studio
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-slate-950 py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
          <p className="font-semibold text-white">
            SpectraFit <span className="text-orange-600">AI</span>
          </p>
          <p>Virtual eyewear fitting for shoppers, stylists, and optical teams.</p>
        </div>
      </footer>
    </main>
  );
}
