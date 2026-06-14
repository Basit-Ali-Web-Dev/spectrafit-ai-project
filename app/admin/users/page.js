import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/productCatalog";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      orders: { select: { total: true, status: true } },
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Users</h1>
        <p className="text-sm text-slate-500">{users.length} total</p>
      </header>

      <section className="overflow-hidden rounded-xl border border-white/5 bg-slate-900/60 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/5 bg-white/5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Total spent</th>
                <th className="px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => {
                const totalSpent = u.orders
                  .filter((o) => o.status !== "CANCELLED")
                  .reduce((sum, o) => sum + o.total, 0);
                const initial = (u.name || u.email || "?")[0].toUpperCase();
                return (
                  <tr key={u.id} className="transition hover:bg-white/5">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-violet-600 text-sm font-bold text-white">
                          {initial}
                        </div>
                        <span className="font-semibold text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-300">{u.email}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide ${
                          u.role === "ADMIN"
                            ? "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30"
                            : "bg-white/10 text-slate-300 ring-1 ring-white/10"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-300">{u.orders.length}</td>
                    <td className="px-5 py-3 font-semibold text-white">
                      {formatPrice(totalSpent)}
                    </td>
                    <td className="px-5 py-3 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
