"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function ShopSortDropdown({ current }) {
  const router = useRouter();
  const params = useSearchParams();

  const onChange = (e) => {
    const next = new URLSearchParams(params);
    next.set("sort", e.target.value);
    router.push(`/shop?${next.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <label
        htmlFor="sort"
        className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400"
      >
        Sort
      </label>
      <select
        id="sort"
        value={current}
        onChange={onChange}
        className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-white outline-none transition focus:border-orange-500/60"
      >
        <option value="trending" className="bg-slate-900">Trending</option>
        <option value="price-asc" className="bg-slate-900">Price · low → high</option>
        <option value="price-desc" className="bg-slate-900">Price · high → low</option>
      </select>
    </div>
  );
}
