import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function TasbeehCounter({ target, label, onComplete }) {
  const { t } = useTranslation();
  const [count, setCount] = useState(0);
  const done = count >= target;

  const handleTap = () => {
    if (done) return;
    setCount((c) => c + 1);
  };

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{label}</h2>

      <button
        onClick={handleTap}
        disabled={done}
        className={`w-48 h-48 rounded-full flex items-center justify-center text-5xl font-bold shadow-lg transition-transform active:scale-95 ${
          done
            ? 'bg-green-500 text-white'
            : 'bg-amber-500 hover:bg-amber-600 text-white'
        }`}
      >
        {count}
      </button>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        {count} / {target}
      </p>

      {done && (
        <button onClick={onComplete}
          className="px-8 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm">
          {t('punishments.done')}
        </button>
      )}
    </div>
  );
}
