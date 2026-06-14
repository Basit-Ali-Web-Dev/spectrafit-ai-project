import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">Profile</p>
        <h2 className="mt-1 text-lg font-semibold text-white">{user.name}</h2>
        <p className="text-sm text-slate-400">{user.email}</p>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <Field label="Role" value={user.role} accent={user.role === "ADMIN" ? "violet" : "slate"} />
          <Field label="Total orders" value={user._count.orders} accent="orange" />
          <Field
            label="Member since"
            value={new Date(user.createdAt).toLocaleDateString()}
            accent="cyan"
          />
        </dl>
      </section>
    </div>
  );
}

const ACCENT_STYLES = {
  orange: "text-orange-300",
  cyan: "text-cyan-300",
  violet: "text-violet-300",
  slate: "text-slate-300",
};

function Field({ label, value, accent = "slate" }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${ACCENT_STYLES[accent]}`}>{value}</p>
    </div>
  );
}
