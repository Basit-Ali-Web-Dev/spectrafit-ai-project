"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { Filter, X } from "lucide-react";

export default function ShopFilters({
  facets,
  active,
}) {
  const router = useRouter();
  const params = useSearchParams();

  const updateParam = (key, values) => {
    const next = new URLSearchParams(params);
    next.delete(key);
    if (Array.isArray(values)) {
      values.forEach((v) => next.append(key, v));
    } else if (values) {
      next.set(key, values);
    }
    next.delete("page");
    router.push(`/shop?${next.toString()}`, { scroll: false });
  };

  const toggleMulti = (key, value) => {
    const current = active[key] ?? [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateParam(key, next);
  };

  const setPriceBucket = (bucket) => {
    updateParam("price", bucket === active.price ? null : bucket);
  };

  const toggleInStock = () => {
    updateParam("inStock", active.inStock ? null : "1");
  };

  const activeChips = useMemo(() => {
    const chips = [];
    for (const cat of active.category ?? [])
      chips.push({ key: "category", value: cat, label: cat });
    for (const sf of active.styleFamily ?? [])
      chips.push({ key: "styleFamily", value: sf, label: sf });
    for (const fs of active.faceShape ?? [])
      chips.push({ key: "faceShape", value: fs, label: `For ${fs}` });
    if (active.price)
      chips.push({
        key: "price",
        value: active.price,
        label: priceBucketLabel(active.price),
      });
    if (active.inStock)
      chips.push({ key: "inStock", value: "1", label: "In stock" });
    return chips;
  }, [active]);

  return (
    <aside className="space-y-5">
      <header className="flex items-center gap-2">
        <Filter size={16} className="text-orange-300" />
        <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-orange-300">
          Filters
        </h2>
      </header>

      {activeChips.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {activeChips.map((chip) => (
              <button
                key={`${chip.key}-${chip.value}`}
                type="button"
                onClick={() => {
                  if (chip.key === "price" || chip.key === "inStock") {
                    updateParam(chip.key, null);
                  } else {
                    toggleMulti(chip.key, chip.value);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-full border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25"
              >
                {chip.label}
                <X size={12} />
              </button>
            ))}
          </div>
          <Link
            href="/shop"
            className="inline-block text-xs font-semibold text-slate-400 hover:text-white"
          >
            Clear all
          </Link>
        </div>
      )}

      <FilterGroup title="Category">
        {facets.categories.map((c) => (
          <Checkbox
            key={c.value}
            label={c.value}
            count={c.count}
            checked={(active.category ?? []).includes(c.value)}
            onToggle={() => toggleMulti("category", c.value)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Price">
        {[
          { id: "lt150", label: "Under $150" },
          { id: "150-200", label: "$150 – $200" },
          { id: "gt200", label: "Over $200" },
        ].map((bucket) => (
          <Radio
            key={bucket.id}
            label={bucket.label}
            checked={active.price === bucket.id}
            onToggle={() => setPriceBucket(bucket.id)}
          />
        ))}
      </FilterGroup>

      {facets.styleFamilies.length > 0 && (
        <FilterGroup title="Style family">
          {facets.styleFamilies.map((s) => (
            <Checkbox
              key={s.value}
              label={s.value}
              count={s.count}
              checked={(active.styleFamily ?? []).includes(s.value)}
              onToggle={() => toggleMulti("styleFamily", s.value)}
            />
          ))}
        </FilterGroup>
      )}

      {facets.faceShapes.length > 0 && (
        <FilterGroup title="Best for face shape">
          <div className="flex flex-wrap gap-2">
            {facets.faceShapes.map((fs) => {
              const isOn = (active.faceShape ?? []).includes(fs);
              return (
                <button
                  key={fs}
                  type="button"
                  onClick={() => toggleMulti("faceShape", fs)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    isOn
                      ? "border border-orange-500/40 bg-orange-500/20 text-orange-200"
                      : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {fs}
                </button>
              );
            })}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title="Availability">
        <Checkbox
          label="In stock only"
          checked={!!active.inStock}
          onToggle={toggleInStock}
        />
      </FilterGroup>
    </aside>
  );
}

function FilterGroup({ title, children }) {
  return (
    <section>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        {title}
      </p>
      <div className="space-y-1.5">{children}</div>
    </section>
  );
}

function Checkbox({ label, count, checked, onToggle }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 cursor-pointer rounded border-white/20 bg-white/10 text-orange-500 focus:ring-orange-500/40"
      />
      <span className="flex-1">{label}</span>
      {typeof count === "number" && (
        <span className="text-xs text-slate-500">{count}</span>
      )}
    </label>
  );
}

function Radio({ label, checked, onToggle }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
      <input
        type="radio"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 cursor-pointer border-white/20 bg-white/10 text-orange-500 focus:ring-orange-500/40"
      />
      <span className="flex-1">{label}</span>
    </label>
  );
}

function priceBucketLabel(id) {
  return id === "lt150" ? "Under $150" : id === "150-200" ? "$150 – $200" : "Over $200";
}
