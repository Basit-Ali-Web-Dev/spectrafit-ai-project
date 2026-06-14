"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Camera,
  LayoutGrid,
  LogOut,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutGrid },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/users", label: "Users", icon: Users },
];

export default function AdminSidebar({ user }) {
  const pathname = usePathname();
  const initial = (user?.name || user?.email || "?")[0].toUpperCase();

  return (
    <aside className="sticky top-0 flex h-dvh w-64 shrink-0 flex-col border-r border-white/5 bg-slate-900">
      <div className="flex items-center gap-3 border-b border-white/5 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 text-white shadow-lg shadow-orange-950/30">
          <Camera size={20} />
        </div>
        <div>
          <p className="text-sm font-bold leading-none text-white">
            SpectraFit <span className="text-orange-400">AI</span>
          </p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-violet-300">
            Admin
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? "bg-orange-500/15 text-orange-200 ring-1 ring-orange-500/30"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={17} className={active ? "text-orange-300" : ""} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/5 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 text-sm font-bold text-white">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10"
        >
          <LogOut size={17} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
