import { useTranslation } from 'react-i18next';
import { levelProgress } from '../../game/xpEngine';

export default function XPBar({ xp }) {
  const { t } = useTranslation();
  const { level, current, needed } = levelProgress(xp);

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-l from-amber-500/10 to-amber-500/5 dark:from-amber-400/10 dark:to-transparent border border-amber-200 dark:border-amber-800">
      <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow">
        {level}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between text-[11px] mb-1">
          <span className="font-bold text-amber-700 dark:text-amber-300">{t('xp.level', { level })}</span>
          <span className="text-gray-500 dark:text-gray-400 tabular-nums">{current} / {needed} XP</span>
        </div>
        <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-amber-500 transition-all duration-500"
            style={{ width: `${Math.min(100, (current / needed) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
