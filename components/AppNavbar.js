"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain, Camera, Crown, Home, Share2, Zap } from "lucide-react";

const NAV_ITEMS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Try-On", href: "/virtual-try-on", icon: Camera },
  { name: "Insights", href: "/ai-insights", icon: Brain },
  { name: "Social", href: "/social", icon: Share2 },
  { name: "Pro", href: "/pro-features", icon: Zap },
  { name: "Premium", href: "/premium", icon: Crown },
];

export default function Navbar() {
  const pathname = usePathname();

  if (pathname === "/") return null;

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 px-5 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white shadow-lg shadow-orange-700/20">
            <Camera size={20} />
          </div>
          <div className="hidden sm:block">
            <p className="text-base font-bold leading-none text-slate-950">
              SpectraFit <span className="text-orange-600">AI</span>
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Virtual eyewear studio
            </p>
          </div>
        </Link>

        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-slate-200 bg-slate-50 p-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-orange-500 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-orange-600"
                }`}
              >
                <Icon size={16} />
                <span className="hidden md:inline">{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="hidden h-10 w-10 lg:block" />
      </div>
    </nav>
  );
}
