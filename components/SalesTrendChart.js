"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/productCatalog";

// Interactive inline-SVG area chart. No deps.
// `points` is an array of { fullLabel, value } — one per day, oldest → newest.
export default function SalesTrendChart({ points, accent = "orange" }) {
  const width = 640;
  const height = 220;
  const padX = 36;
  const padTop = 16;
  const padBottom = 40;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const max = Math.max(1, ...points.map((p) => p.value));
  const total = points.reduce((sum, p) => sum + p.value, 0);
  const stepX = points.length > 1 ? innerW / (points.length - 1) : innerW;

  const coords = useMemo(
    () =>
      points.map((p, i) => ({
        x: padX + i * stepX,
        y: padTop + innerH - (p.value / max) * innerH,
        value: p.value,
        fullLabel: p.fullLabel,
        shortLabel: p.shortLabel ?? p.fullLabel,
      })),
    [points, stepX, innerH, max]
  );

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)} ${
    padTop + innerH
  } L${coords[0].x.toFixed(1)} ${padTop + innerH} Z`;

  const stroke = accent === "fuchsia" ? "#e879f9" : "#fb923c";
  const fillId = `salesFill-${accent}`;
  const [hover, setHover] = useState(null);

  const handleMove = (e) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const xInChart = xRatio * width;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const d = Math.abs(coords[i].x - xInChart);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    setHover(best);
  };

  const ticks = [0, 0.5, 1].map((t) => ({
    y: padTop + innerH * (1 - t),
    label: t === 0 ? "$0" : t === 1 ? formatPrice(max) : formatPrice(max / 2),
  }));

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-full w-full"
        onMouseMove={handleMove}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.32" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* horizontal grid + Y-axis values */}
        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={padX}
              y1={t.y}
              x2={padX + innerW}
              y2={t.y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 3"
            />
            <text
              x={padX - 6}
              y={t.y + 3}
              textAnchor="end"
              className="fill-slate-500"
              style={{ fontSize: 10 }}
            >
              {t.label}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${fillId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={stroke}
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* hover indicator */}
        {hover !== null && (
          <>
            <line
              x1={coords[hover].x}
              y1={padTop}
              x2={coords[hover].x}
              y2={padTop + innerH}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1"
            />
            <circle
              cx={coords[hover].x}
              cy={coords[hover].y}
              r="5"
              fill={stroke}
              stroke="#0f172a"
              strokeWidth="2"
            />
          </>
        )}

        {/* X-axis labels — show every other day */}
        {coords.map((c, i) =>
          i % 2 === 0 ? (
            <text
              key={`x-${i}`}
              x={c.x}
              y={height - 14}
              textAnchor="middle"
              className="fill-slate-500"
              style={{ fontSize: 10 }}
            >
              {c.shortLabel}
            </text>
          ) : null
        )}
      </svg>

      {hover !== null && (
        <div
          className="pointer-events-none absolute z-10 rounded-lg border border-white/10 bg-slate-950/95 px-3 py-2 shadow-xl shadow-slate-950/40 backdrop-blur"
          style={{
            left: `${(coords[hover].x / width) * 100}%`,
            top: `${((coords[hover].y - 8) / height) * 100}%`,
            transform: "translate(-50%, -100%)",
          }}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {coords[hover].fullLabel}
          </p>
          <p className="mt-0.5 text-sm font-bold text-white">
            {formatPrice(coords[hover].value)}
          </p>
        </div>
      )}

      <p className="absolute right-2 top-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
        Total · <span className="text-slate-300">{formatPrice(total)}</span>
      </p>
    </div>
  );
}
