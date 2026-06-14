"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brain, Camera, Crown, Home, Share2, ShoppingBag, Zap } from "lucide-react";
import CartButton from "./CartButton";
import UserMenu from "./UserMenu";

const NAV_ITEMS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Shop", href: "/shop", icon: ShoppingBag },
  { name: "Try-On", href: "/virtual-try-on", icon: Camera },
  { name: "Insights", href: "/ai-insights", icon: Brain },
  { name: "Social", href: "/social", icon: Share2 },
  { name: "Pro", href: "/pro-features", icon: Zap },
  { name: "Premium", href: "/premium", icon: Crown },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/92 px-5 py-3 text-white backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white shadow-lg shadow-orange-700/20">
            <Camera size={20} />
          </div>
          <div className="hidden sm:block">
            <p className="text-base font-bold leading-none text-white">
              SpectraFit <span className="text-orange-600">AI</span>
            </p>
            <p className="mt-1 text-xs font-medium text-slate-400">
              Virtual eyewear studio
            </p>
          </div>
        </Link>

        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/5 p-1">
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
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={16} />
                <span className="hidden md:inline">{item.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <CartButton />
          <UserMenu />
        </div>
      </div>
    </nav>
  );
}
