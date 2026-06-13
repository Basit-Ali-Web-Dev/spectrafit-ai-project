import Link from "next/link";
import { Package, User } from "lucide-react";
import { auth } from "@/auth";

export default async function AccountLayout({ children }) {
  const session = await auth();

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">My account</h1>
          <p className="text-sm text-slate-500">{session?.user?.email}</p>
        </header>

        <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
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
      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-white hover:shadow-sm"
    >
      <Icon size={16} />
      {children}
    </Link>
  );
}
