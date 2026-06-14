"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Boxes, Minus, Plus, Save } from "lucide-react";

const REASON_STYLES = {
  ORDER_PLACED: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30",
  ORDER_CANCELLED: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
  ORDER_REACTIVATED: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
  MANUAL_ADJUST: "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30",
  INITIAL_SEED: "bg-slate-700/40 text-slate-300 ring-1 ring-slate-500/30",
};

const REASON_LABEL = {
  ORDER_PLACED: "Order placed",
  ORDER_CANCELLED: "Order cancelled",
  ORDER_REACTIVATED: "Order reactivated",
  MANUAL_ADJUST: "Manual adjust",
  INITIAL_SEED: "Initial seed",
};

export default function StockAdjuster({ slug, currentStock, movements }) {
  const router = useRouter();
  const [delta, setDelta] = useState(1);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const onApply = async (e) => {
    e.preventDefault();
    setError("");
    if (!delta || delta === 0) {
      setError("Delta can't be zero.");
      return;
    }
    setSaving(true);
    const res = await fetch(`/api/admin/products/${slug}/stock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta: Number(delta), note }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not update stock.");
      return;
    }
    setDelta(1);
    setNote("");
    router.refresh();
  };

  const stockClass =
    currentStock === 0
      ? "text-rose-300"
      : currentStock <= 3
        ? "text-amber-300"
        : "text-emerald-300";

  return (
    <section className="rounded-xl border border-white/5 bg-slate-900/60 p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/30">
          <Boxes size={18} />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            Inventory
          </p>
          <p className={`text-2xl font-bold ${stockClass}`}>{currentStock} in stock</p>
        </div>
      </div>

      <form onSubmit={onApply} className="mt-5 space-y-3">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                Delta
              </span>
              <div className="inline-flex w-full items-center rounded-lg border border-white/10 bg-slate-950/60 p-1">
                <button
                  type="button"
                  onClick={() => setDelta((d) => Number(d) - 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <Minus size={14} />
                </button>
                <input
                  type="number"
                  value={delta}
                  onChange={(e) => setDelta(e.target.value)}
                  className="flex-1 bg-transparent px-2 text-center text-sm font-semibold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => setDelta((d) => Number(d) + 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <Plus size={14} />
                </button>
              </div>
              <span className="mt-1 block text-xs text-slate-500">
                Negative removes stock.
              </span>
            </label>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            Note (optional)
          </span>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Received pallet from supplier"
            className="block w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-500/60"
          />
        </label>

        {error && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:bg-slate-700"
        >
          <Save size={15} />
          {saving ? "Updating..." : `Apply ${Number(delta) > 0 ? "+" : ""}${delta}`}
        </button>
      </form>

      {movements.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
            Recent movements
          </p>
          <ul className="mt-3 space-y-2">
            {movements.map((m) => (
              <li
                key={m.id}
                className="rounded-lg border border-white/5 bg-white/5 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${REASON_STYLES[m.reason]}`}
                  >
                    {REASON_LABEL[m.reason] ?? m.reason}
                  </span>
                  <span
                    className={`font-mono font-bold ${
                      m.delta > 0 ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {m.delta > 0 ? "+" : ""}
                    {m.delta}
                  </span>
                </div>
                <p className="mt-1 text-slate-400">
                  {m.before} → {m.after}
                  {m.orderNumber && (
                    <>
                      {" "}
                      · order <span className="font-mono text-slate-300">{m.orderNumber}</span>
                    </>
                  )}
                </p>
                {m.note && <p className="mt-1 text-slate-500">{m.note}</p>}
                <p className="mt-1 text-[10px] text-slate-600">
                  {new Date(m.createdAt).toLocaleString()}
                  {m.user?.email && ` · ${m.user.email}`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
