import Link from "next/link";
import { Package, User } from "lucide-react";
import { auth } from "@/auth";

export default async function AccountLayout({ children }) {
  const session = await auth();

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Account</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            My account
          </h1>
          <p className="mt-1 text-sm text-slate-400">{session?.user?.email}</p>
        </header>

        <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
          <nav className="space-y-1">
            <NavLink href="/account" icon={User}>Profile</NavLink>
            <NavLink href="/account/orders" icon={Package}>My orders</NavLink>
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
