import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getHeatmapData, toWeekColumns } from '../../utils/heatmapData';

const BUCKET_CLASSES = [
  'bg-gray-100 dark:bg-gray-800',
  'bg-amber-200 dark:bg-amber-900',
  'bg-amber-400 dark:bg-amber-700',
  'bg-amber-500 dark:bg-amber-500',
  'bg-amber-600 dark:bg-amber-400',
];

export default function Heatmap({ habits, days = 182, compact = false }) {
  const { t } = useTranslation();
  const [weeks, setWeeks] = useState([]);
  const [selected, setSelected] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    getHeatmapData(habits, days).then((data) => {
      if (!cancelled) setWeeks(toWeekColumns(data));
    });
    return () => { cancelled = true; };
  }, [habits, days]);

  // Newest week starts visible.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [weeks]);

  const cellSize = compact ? 'w-2.5 h-2.5' : 'w-3 h-3';

  return (
    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
      {!compact && (
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
          {t('heatmap.title')}
        </p>
      )}
      <div ref={scrollRef} className="overflow-x-auto" dir="ltr">
        <div className="flex gap-[3px] w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day, di) =>
                day ? (
                  <button
                    key={di}
                    onClick={() => setSelected(selected?.date === day.date ? null : day)}
                    className={`${cellSize} rounded-[3px] ${BUCKET_CLASSES[day.bucket]} ${
                      selected?.date === day.date ? 'ring-2 ring-amber-500' : ''
                    }`}
                    aria-label={day.date}
                  />
                ) : (
                  <div key={di} className={`${cellSize}`} />
                )
              )}
            </div>
          ))}
        </div>
      </div>
      {selected && (
        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-2 text-center" dir="auto">
          {selected.date} · {t('heatmap.tooltip', { completed: selected.completed, scheduled: selected.scheduled })}
        </p>
      )}
      <div className="flex items-center gap-1 mt-2 justify-end" dir="ltr">
        <span className="text-[10px] text-gray-400 me-1">{t('heatmap.less')}</span>
        {BUCKET_CLASSES.map((c, i) => (
          <div key={i} className={`w-2.5 h-2.5 rounded-[3px] ${c}`} />
        ))}
        <span className="text-[10px] text-gray-400 ms-1">{t('heatmap.more')}</span>
      </div>
    </div>
  );
}
