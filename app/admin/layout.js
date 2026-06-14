import Link from "next/link";
import { Package, Shield, Users } from "lucide-react";
import { auth } from "@/auth";

export default async function AdminLayout({ children }) {
  const session = await auth();

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/30">
            <Shield size={22} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
              Admin
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
              Operations panel
            </h1>
            <p className="mt-1 text-sm text-slate-400">{session?.user?.email}</p>
          </div>
        </header>

        <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
          <nav className="space-y-1">
            <NavLink href="/admin" icon={Shield}>Dashboard</NavLink>
            <NavLink href="/admin/orders" icon={Package}>Orders</NavLink>
            <NavLink href="/admin/users" icon={Users}>Users</NavLink>
          </nav>
          <div>{children}</div>
        </div>
      </div>
    </main>
  );
}

function NavLink({ href, icon: Icon, children }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/10 hover:bg-white/5 hover:text-white"
    >
      <Icon size={16} />
      {children}
    </Link>
  );
}
