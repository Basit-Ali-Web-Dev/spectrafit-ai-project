"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Camera,
  Brain,
  Share2,
  Zap,
  Crown,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  // ❌ Home page par navbar hide
  if (pathname === "/") return null;

  const navItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Virtual Try-On", href: "/virtual-try-on", icon: Camera },
    { name: "AI Insights", href: "/ai-insights", icon: Brain },
    { name: "Social", href: "/social", icon: Share2 },
    { name: "Pro Features", href: "/pro-features", icon: Zap },
    { name: "Premium", href: "/premium", icon: Crown },
  ];

  return (
    <nav className="w-full bg-[#eaf4f8] px-6 py-4 flex items-center justify-between">

      {/* LEFT LOGO */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-400 flex items-center justify-center animate-spin-slow">
          <span className="text-white font-bold text-lg">∞</span>
        </div>

        <div>
          <h1 className="font-bold text-lg leading-none">
            VirtualSpecs <span className="text-orange-500">AI Pro</span>
          </h1>
          <p className="text-xs text-gray-500">
            Enterprise Virtual Try-On Platform
          </p>
        </div>
      </div>

      {/* CENTER NAV */}
      <div className="flex gap-2 bg-[#dfeef5] px-3 py-2 rounded-full">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-full text-sm
                transition
                ${
                  isActive
                    ? "bg-orange-400 text-white"
                    : "text-gray-700 hover:bg-white"
                }
              `}
            >
              <Icon size={16} />
              {item.name}
            </Link>
          );
        })}
      </div>

      {/* RIGHT EMPTY (cart baad mein) */}
      <div className="w-10"></div>

      {/* local animation */}
      <style jsx>{`
        .animate-spin-slow {
          animation: spin 6s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </nav>
  );
}
