"use client";

import { useState } from "react";

// Donut chart for status distribution with hover highlight.
// `slices` is an array of { label, value, color }.
export default function StatusDonut({ slices }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const [hover, setHover] = useState(null);

  if (total === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">No orders yet.</p>
    );
  }

  const size = 180;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  let offset = 0;
  const segments = slices.map((s) => {
    if (s.value === 0) return null;
    const length = (s.value / total) * c;
    const seg = { ...s, length, offset, pct: (s.value / total) * 100 };
    offset += length;
    return seg;
  }).filter(Boolean);

  const activeSlice = hover !== null ? segments[hover] : null;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={stroke}
          />
          {segments.map((seg, idx) => (
            <circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={hover === idx ? stroke + 4 : stroke}
              strokeDasharray={`${seg.length} ${c - seg.length}`}
              strokeDashoffset={-seg.offset}
              style={{
                transition: "stroke-width 120ms ease",
                opacity: hover !== null && hover !== idx ? 0.35 : 1,
                cursor: "pointer",
              }}
              onMouseEnter={() => setHover(idx)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {activeSlice ? (
            <>
              <p className="text-2xl font-bold text-white">{activeSlice.value}</p>
              <p
                className="text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: activeSlice.color }}
              >
                {activeSlice.label}
              </p>
              <p className="text-[10px] text-slate-500">{activeSlice.pct.toFixed(0)}%</p>
            </>
          ) : (
            <>
              <p className="text-3xl font-bold text-white">{total}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Orders
              </p>
            </>
          )}
        </div>
      </div>

      <ul className="flex-1 space-y-1.5 text-sm">
        {segments.map((seg, idx) => (
          <li
            key={seg.label}
            onMouseEnter={() => setHover(idx)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-center gap-2 rounded-md px-2 py-1.5 transition ${
              hover === idx ? "bg-white/5" : ""
            }`}
            style={{ cursor: "pointer" }}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: seg.color }}
            />
            <span className="font-semibold text-slate-300">{seg.label}</span>
            <span className="ml-auto pl-3 text-xs text-slate-500">
              {seg.pct.toFixed(0)}%
            </span>
            <span className="w-8 text-right font-semibold text-white">{seg.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
