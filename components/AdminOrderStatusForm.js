"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function AdminOrderStatusForm({ orderNumber, status }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    if (value === status) return;
    setSaving(true);
    setError("");
    const res = await fetch(`/api/orders/${orderNumber}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: value }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not update status.");
      return;
    }
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit}>
      <label className="block">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-violet-200">
          Update status
        </span>
        <div className="mt-1.5 flex gap-2">
          <select
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-white outline-none transition focus:border-violet-400/60 focus:bg-white/10 focus:ring-2 focus:ring-violet-500/20"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s} className="bg-slate-900">{s}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={saving || value === status}
            className="rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </label>
      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
    </form>
  );
}
