import { useState } from 'react';

// Minimal single-series line chart (SVG polyline + area fill + tap dots).
// strokeClass drives color via currentColor; optional goal reference line.
export default function LineChart({
  data,
  strokeClass = 'text-sky-500 dark:text-sky-600',
  formatValue = (v) => v,
  goal = null,
  maxValue = null,
}) {
  const [selected, setSelected] = useState(null);
  if (data.length === 0) return null;

  const W = 300;
  const H = 90;
  const PAD = 6;
  const max = Math.max(maxValue ?? 0, goal ?? 0, ...data.map((d) => d.value), 1);

  const x = (i) => PAD + (i / Math.max(data.length - 1, 1)) * (W - 2 * PAD);
  const y = (v) => H - PAD - (v / max) * (H - 2 * PAD);
  const points = data.map((d, i) => `${x(i)},${y(d.value)}`).join(' ');
  const area = `${PAD},${H - PAD} ${points} ${x(data.length - 1)},${H - PAD}`;

  return (
    <div dir="ltr">
      <svg viewBox={`0 0 ${W} ${H}`} className={`w-full ${strokeClass}`}>
        {goal != null && (
          <line x1={PAD} x2={W - PAD} y1={y(goal)} y2={y(goal)}
            stroke="currentColor" strokeWidth="1" strokeDasharray="4 3" opacity="0.4" />
        )}
        <polygon points={area} fill="currentColor" opacity="0.12" />
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <circle
            key={i}
            cx={x(i)} cy={y(d.value)}
            r={selected === i ? 5 : 3.5}
            fill="currentColor"
            className="cursor-pointer"
            stroke="var(--chart-surface, white)"
            strokeWidth="1.5"
            onClick={() => setSelected(selected === i ? null : i)}
          />
        ))}
        {selected != null && (
          <text
            x={Math.min(Math.max(x(selected), 24), W - 24)}
            y={Math.max(y(data[selected].value) - 9, 10)}
            textAnchor="middle"
            className="fill-gray-700 dark:fill-gray-200"
            fontSize="10"
            fontWeight="bold"
          >
            {formatValue(data[selected].value)}
          </text>
        )}
      </svg>
      <div className="flex justify-between mt-0.5">
        <span className="text-[8px] text-gray-400">{data[0]?.label}</span>
        <span className="text-[8px] text-gray-400">{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}
