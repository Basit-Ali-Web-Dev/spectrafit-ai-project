// Donut chart for status distribution.
// `slices` is an array of { label, value, color }. Renders nothing if everything is zero.
export default function StatusDonut({ slices }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) {
    return (
      <p className="text-center text-sm text-slate-500">No orders yet.</p>
    );
  }

  const size = 180;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={stroke}
          />
          {slices.map((s) => {
            if (s.value === 0) return null;
            const length = (s.value / total) * c;
            const segment = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={stroke}
                strokeDasharray={`${length} ${c - length}`}
                strokeDashoffset={-offset}
              />
            );
            offset += length;
            return segment;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-3xl font-bold text-white">{total}</p>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Orders</p>
        </div>
      </div>

      <ul className="space-y-2 text-sm">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            <span className="font-semibold text-slate-300">{s.label}</span>
            <span className="ml-auto pl-4 font-semibold text-white">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
