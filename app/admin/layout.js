import { auth } from "@/auth";
import AdminSidebar from "@/components/AdminSidebar";

export default async function AdminLayout({ children }) {
  const session = await auth();

  return (
    <div className="flex min-h-dvh bg-slate-950 text-white">
      <AdminSidebar user={session?.user} />
      <main className="min-w-0 flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
