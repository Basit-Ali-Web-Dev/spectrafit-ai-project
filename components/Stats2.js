import { BadgeCheck, Camera, ScanFace, Sparkles } from "lucide-react";

const STATS = [
  {
    value: "12",
    label: "Curated frames",
    detail: "Style, fit, lens, and face-shape metadata",
    Icon: BadgeCheck,
    tone: "bg-orange-50 text-orange-700 group-hover:bg-orange-500",
  },
  {
    value: "3D",
    label: "Live preview",
    detail: "Camera-anchored frame placement",
    Icon: Camera,
    tone: "bg-sky-50 text-sky-700 group-hover:bg-sky-500",
  },
  {
    value: "AI",
    label: "Fit insight",
    detail: "Face-shape-aware recommendations",
    Icon: ScanFace,
    tone: "bg-violet-50 text-violet-700 group-hover:bg-violet-500",
  },
  {
    value: "PNG",
    label: "Custom upload",
    detail: "Fast transparent cutouts for personal frames",
    Icon: Sparkles,
    tone: "bg-fuchsia-50 text-fuchsia-700 group-hover:bg-fuchsia-500",
  },
];

export default function StatsSection() {
  return (
    <section className="w-full bg-slate-50 pt-4 pb-14">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-xl shadow-orange-950/10 md:grid-cols-4">
          {STATS.map(({ value, label, detail, Icon, tone }) => (
            <div
              key={label}
              className="group rounded-lg border border-slate-100 bg-slate-50 p-4 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-white"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg transition group-hover:text-white ${tone}`}>
                <Icon size={19} />
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-950">{value}</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{label}</p>
              <p className="mt-2 text-sm leading-5 text-slate-500">{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
