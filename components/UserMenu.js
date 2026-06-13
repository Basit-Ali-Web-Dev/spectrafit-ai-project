"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { LogIn, LogOut, Package, Shield, User } from "lucide-react";

export default function UserMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (status === "loading") {
    return <div className="h-10 w-10 animate-pulse rounded-full bg-white/10" />;
  }

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20"
      >
        <LogIn size={16} />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  const initial = (session.user.name || session.user.email || "?")[0].toUpperCase();
  const isAdmin = session.user.role === "ADMIN";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 text-sm font-bold text-white shadow-sm transition hover:scale-105"
        title={session.user.name || session.user.email}
      >
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-lg border border-white/10 bg-slate-950 text-white shadow-2xl shadow-slate-950/40">
          <div className="border-b border-white/10 p-3">
            <p className="truncate text-sm font-semibold">{session.user.name}</p>
            <p className="truncate text-xs text-slate-400">{session.user.email}</p>
          </div>

          <MenuItem href="/account/orders" icon={Package} onClick={() => setOpen(false)}>
            My orders
          </MenuItem>
          <MenuItem href="/account" icon={User} onClick={() => setOpen(false)}>
            Account
          </MenuItem>
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 border-y border-violet-500/30 bg-violet-500/15 px-3 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25"
            >
              <Shield size={15} />
              Admin panel
            </Link>
          )}

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex w-full cursor-pointer items-center gap-2 border-t border-white/10 px-3 py-2.5 text-left text-sm text-rose-300 hover:bg-white/5"
          >
            <LogOut size={15} />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function MenuItem({ href, icon: Icon, children, onClick }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-200 transition hover:bg-white/5"
    >
      <Icon size={15} />
      {children}
    </Link>
  );
}
