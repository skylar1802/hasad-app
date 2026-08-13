import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

// Wall-clock countdown (survives screen-off) with an SVG progress ring.
export default function ExerciseTimer({ label, durationSeconds, onComplete }) {
  const { t } = useTranslation();
  const [remaining, setRemaining] = useState(durationSeconds);
  const [running, setRunning] = useState(false);
  const startTimeRef = useRef(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    setRemaining(durationSeconds);
    setRunning(false);
  }, [durationSeconds]);

  useEffect(() => {
    if (!running) return;

    startTimeRef.current = Date.now();
    const startRemaining = remaining;

    const tick = () => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const newRemaining = Math.max(0, startRemaining - elapsed);
      setRemaining(newRemaining);
      if (newRemaining <= 0) {
        clearInterval(intervalRef.current);
        setRunning(false);
      }
    };

    intervalRef.current = setInterval(tick, 500);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = 1 - remaining / durationSeconds;

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      {label && <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{label}</h2>}

      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" className="text-gray-200 dark:text-gray-700" />
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4"
            className="text-amber-500"
            strokeDasharray={`${progress * 283} 283`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-bold text-gray-900 dark:text-gray-100 font-mono tabular-nums">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
      </div>

      {!running && remaining === durationSeconds && (
        <button onClick={() => setRunning(true)}
          className="px-8 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm">
          {t('fitness.start')}
        </button>
      )}

      {!running && remaining === 0 && (
        <button onClick={onComplete}
          className="px-8 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm">
          {t('fitness.done')}
        </button>
      )}

      {running && (
        <p className="text-sm text-gray-500 animate-pulse">{t('fitness.inProgress')}</p>
      )}
    </div>
  );
}
