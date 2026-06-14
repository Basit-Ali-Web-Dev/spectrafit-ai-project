"use client";

import { Plus, Check } from "lucide-react";

// Renders saved Address rows as pickable cards. The currently-applied address
// is highlighted; "+ Use a new address" lets the user manually fill the form.
export default function SavedAddressPicker({ addresses, selectedId, onPick, onClear }) {
  if (!addresses?.length) return null;

  return (
    <div className="mb-4 space-y-2">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        Your saved addresses
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {addresses.map((a) => {
          const isSelected = a.id === selectedId;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => onPick(a)}
              className={`group relative rounded-lg border p-3 text-left transition ${
                isSelected
                  ? "border-orange-500/40 bg-orange-500/10 ring-1 ring-orange-500/30"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              {isSelected && (
                <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-white">
                  <Check size={12} />
                </span>
              )}
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-white">{a.fullName}</p>
                {a.isDefault && (
                  <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-300">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">{a.phone}</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                {a.street}, {a.city}, {a.state} {a.postalCode}
                <br />
                {a.country}
              </p>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onClear}
          className={`flex items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 p-3 text-sm font-semibold text-slate-300 transition hover:border-white/30 hover:bg-white/5 hover:text-white ${
            !selectedId ? "border-orange-500/40 bg-orange-500/10 text-orange-200" : ""
          }`}
        >
          <Plus size={14} />
          Use a new address
        </button>
      </div>
    </div>
  );
}
