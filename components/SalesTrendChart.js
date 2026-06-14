// Simple inline-SVG area chart. No deps.
// `points` is an array of { label, value } — ordered left-to-right.
export default function SalesTrendChart({ points, accent = "orange" }) {
  const width = 600;
  const height = 180;
  const padX = 24;
  const padY = 28;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const max = Math.max(1, ...points.map((p) => p.value));
  const stepX = points.length > 1 ? innerW / (points.length - 1) : innerW;

  const coords = points.map((p, i) => ({
    x: padX + i * stepX,
    y: padY + innerH - (p.value / max) * innerH,
    ...p,
  }));

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)} ${
    padY + innerH
  } L${coords[0].x.toFixed(1)} ${padY + innerH} Z`;

  const stroke = accent === "fuchsia" ? "#e879f9" : "#fb923c";
  const fillId = `salesFill-${accent}`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full">
        <defs>
          <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.35" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* horizontal grid */}
        {[0, 0.5, 1].map((t) => (
          <line
            key={t}
            x1={padX}
            y1={padY + innerH * t}
            x2={padX + innerW}
            y2={padY + innerH * t}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="3 3"
          />
        ))}

        <path d={areaPath} fill={`url(#${fillId})`} />
        <path d={linePath} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {coords.map((c, i) => (
          <circle
            key={i}
            cx={c.x}
            cy={c.y}
            r="3"
            fill="#0f172a"
            stroke={stroke}
            strokeWidth="2"
          />
        ))}

        {coords.map((c, i) => (
          <text
            key={`label-${i}`}
            x={c.x}
            y={height - 6}
            textAnchor="middle"
            className="fill-slate-500"
            style={{ fontSize: 10, fontFamily: "inherit" }}
          >
            {c.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
