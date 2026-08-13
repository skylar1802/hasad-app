import { useState } from 'react';

// Minimal single-series bar chart. Div-based, theme-aware via Tailwind
// classes, values revealed on tap (mobile tooltip) plus selective direct
// labels on the max and latest bars (contrast relief on light surfaces).
export default function BarChart({ data, colorClass = 'bg-amber-500 dark:bg-amber-600', formatValue = (v) => v }) {
  const [selected, setSelected] = useState(null);
  if (data.length === 0) return null;

  const max = Math.max(...data.map((d) => d.value), 1);
  const maxIndex = data.findIndex((d) => d.value === max);

  return (
    <div dir="ltr">
      <div className="flex items-end gap-1.5 h-28">
        {data.map((d, i) => {
          const showLabel = selected === i || (selected === null && d.value > 0 && (i === maxIndex || i === data.length - 1));
          return (
            <button
              key={i}
              onClick={() => setSelected(selected === i ? null : i)}
              className="flex-1 flex flex-col items-center justify-end h-full min-w-0"
            >
              {showLabel && (
                <span className="text-[9px] font-bold text-gray-700 dark:text-gray-200 tabular-nums mb-0.5">
                  {formatValue(d.value)}
                </span>
              )}
              <div
                className={`w-full max-w-[22px] rounded-t-[4px] ${d.value > 0 ? colorClass : 'bg-gray-200 dark:bg-gray-800'} ${
                  selected === i ? 'ring-2 ring-gray-400 dark:ring-gray-500' : ''
                }`}
                style={{ height: `${Math.max(d.value > 0 ? 4 : 2, (d.value / max) * 100)}%` }}
              />
            </button>
          );
        })}
      </div>
      <div className="flex gap-1.5 mt-1">
        {data.map((d, i) => (
          <span key={i} className="flex-1 text-center text-[8px] text-gray-400 truncate">{d.label}</span>
        ))}
      </div>
    </div>
  );
}
