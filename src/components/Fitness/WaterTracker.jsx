import { useTranslation } from 'react-i18next';
import { useNutritionStore } from '../../stores/nutritionStore';
import { useSettingsStore } from '../../stores/settingsStore';

export default function WaterTracker({ onXp }) {
  const { t } = useTranslation();
  const { todayWater, addWaterCup } = useNutritionStore();
  const waterGoal = useSettingsStore((s) => s.waterGoal);

  const cups = todayWater?.cups ?? 0;
  const goal = todayWater?.goal ?? waterGoal;
  const reached = cups >= goal;

  const handleAdd = async (delta) => {
    const xpResult = await addWaterCup(delta);
    if (xpResult && xpResult.amount > 0 && onXp) onXp(xpResult);
  };

  return (
    <div className={`p-4 rounded-xl border ${
      reached
        ? 'bg-sky-50 dark:bg-sky-900/20 border-sky-300 dark:border-sky-700'
        : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">💧 {t('nutrition.water')}</p>
        <p className="text-xs text-gray-500 tabular-nums">{cups} / {goal}</p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => handleAdd(-1)} disabled={cups === 0}
          className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold text-lg disabled:opacity-40">
          −
        </button>
        <div className="flex-1 flex gap-1 justify-center flex-wrap">
          {Array.from({ length: goal }, (_, i) => (
            <span key={i} className={`text-lg ${i < cups ? '' : 'opacity-25 grayscale'}`}>🥤</span>
          ))}
        </div>
        <button onClick={() => handleAdd(1)}
          className="w-10 h-10 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-lg transition-colors">
          +
        </button>
      </div>
      {reached && (
        <p className="text-[11px] text-sky-600 dark:text-sky-300 font-bold text-center mt-2">
          {t('nutrition.goalReached')}
        </p>
      )}
    </div>
  );
}
