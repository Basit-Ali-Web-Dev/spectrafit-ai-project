import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Crown,
  Gem,
  Headphones,
  LockKeyhole,
  Sparkles,
  Zap,
} from "lucide-react";

const PLANS = [
  {
    name: "Studio",
    price: "$0",
    desc: "For exploring the core try-on workflow.",
    cta: "Start free",
    tone: "border-white/10 bg-white/5",
    features: ["Live try-on", "Curated frame catalog", "AI insight preview", "Cart shortlist"],
  },
  {
    name: "Pro",
    price: "$29",
    desc: "For creators, opticians, and high-volume style sessions.",
    cta: "Choose Pro",
    tone: "border-orange-400/50 bg-orange-500/10 shadow-orange-950/30",
    featured: true,
    features: ["Unlimited sessions", "Saved fit presets", "Export-ready looks", "Advanced recommendations"],
  },
  {
    name: "Enterprise",
    price: "$99",
    desc: "For teams that need branding, workflow control, and support.",
    cta: "Talk to us",
    tone: "border-fuchsia-400/40 bg-fuchsia-500/10",
    features: ["Team workspaces", "Custom branding", "Priority support", "Analytics review"],
  },
];

const PREMIUM_FEATURES = [
  { title: "Saved sessions", desc: "Keep fit settings and frame shortlists available between visits.", Icon: BadgeCheck },
  { title: "Priority refinement", desc: "Faster access to advanced try-on controls and review workflows.", Icon: Zap },
  { title: "Secure team review", desc: "Support private styling loops for clients and internal teams.", Icon: LockKeyhole },
  { title: "Premium support", desc: "Guidance for setup, styling flows, and production rollout.", Icon: Headphones },
];

export default function PremiumPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_24%,rgba(249,115,22,0.3),transparent_28%),radial-gradient(circle_at_20%_76%,rgba(217,70,239,0.2),transparent_30%),linear-gradient(135deg,#020617_0%,#111827_58%,#1e1b4b_100%)]" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
            <Crown size={14} />
            Premium
          </div>
          <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-semibold tracking-tight md:text-6xl">
            Upgrade the eyewear workflow from trial to decision engine.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300">
            Premium plans add persistence, exports, team review, and support for
            businesses that want SpectraFit to power real shopping decisions.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-lg border p-6 shadow-xl ${plan.tone}`}
            >
              {plan.featured && (
                <span className="absolute right-4 top-4 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">
                  Recommended
                </span>
              )}
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-orange-200">
                <Gem size={20} />
              </div>
              <h2 className="mt-5 text-2xl font-semibold">{plan.name}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{plan.desc}</p>
              <p className="mt-6 text-4xl font-bold">
                {plan.price}
                <span className="text-base font-medium text-slate-400"> / month</span>
              </p>
              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check size={16} className="text-cyan-300" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/virtual-try-on"
                className="mt-8 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98]"
              >
                {plan.cta}
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 bg-slate-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-700">
              Premium Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Built for repeatable, polished frame decisions.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            {PREMIUM_FEATURES.map(({ title, desc, Icon }) => (
              <div
                key={title}
                className="rounded-lg border border-white/10 bg-white/5 p-5 transition hover:-translate-y-1 hover:bg-white/10"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-500/15 text-orange-300">
                  <Icon size={20} />
                </div>
                <h3 className="mt-5 text-base font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-6xl px-5">
          <div className="rounded-lg border border-white/10 bg-white/5 p-8 md:p-10">
            <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200">
                  <Sparkles size={14} />
                  Studio Upgrade
                </div>
                <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight">
                  Start with the free studio, then scale the workflow when it matters.
                </h2>
              </div>
              <Link
                href="/pro-features"
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-[0.98]"
              >
                Explore Pro
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
