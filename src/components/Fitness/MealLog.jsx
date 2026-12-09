import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNutritionStore } from '../../stores/nutritionStore';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const RATINGS = [
  { value: 'healthy', icon: '🥗' },
  { value: 'normal', icon: '🍽️' },
  { value: 'unhealthy', icon: '🍔' },
];

export default function MealLog({ onXp }) {
  const { t } = useTranslation();
  const { todayMeals, addMeal, deleteMeal } = useNutritionStore();
  const [form, setForm] = useState({ name: '', mealType: 'breakfast', rating: 'normal' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // The name is optional: one tap on type + rating is enough to log.
    const name = form.name.trim() || t(`nutrition.${form.mealType}`);
    const xpResult = await addMeal({ ...form, name });
    if (xpResult && xpResult.amount > 0 && onXp) onXp(xpResult);
    setForm((f) => ({ ...f, name: '' }));
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={handleSubmit} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex flex-col gap-2.5">
        <input type="text" placeholder={t('nutrition.mealName')} value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100" />
        <div className="flex gap-1.5">
          {MEAL_TYPES.map((mt) => (
            <button type="button" key={mt} onClick={() => setForm((f) => ({ ...f, mealType: mt }))}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                form.mealType === mt ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}>
              {t(`nutrition.${mt}`)}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {RATINGS.map((r) => (
            <button type="button" key={r.value} onClick={() => setForm((f) => ({ ...f, rating: r.value }))}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                form.rating === r.value
                  ? r.value === 'healthy' ? 'bg-green-500 text-white' : r.value === 'unhealthy' ? 'bg-red-500 text-white' : 'bg-gray-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}>
              {r.icon} {t(`nutrition.${r.value}`)}
            </button>
          ))}
        </div>
        <button type="submit" className="py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-xs font-bold transition-colors">
          + {t('nutrition.addMeal')}
        </button>
      </form>

      <div className="flex flex-col gap-1.5">
        {todayMeals.map((meal) => (
          <div key={meal.id} className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 text-sm">
            <span>{RATINGS.find((r) => r.value === meal.rating)?.icon}</span>
            <span className="flex-1 font-medium text-gray-900 dark:text-gray-100">{meal.name}</span>
            <span className="text-[10px] text-gray-400">{t(`nutrition.${meal.mealType}`)}</span>
            <button onClick={() => deleteMeal(meal.id)} className="text-gray-400 hover:text-red-500 text-xs">✕</button>
          </div>
        ))}
        {todayMeals.length === 0 && (
          <p className="text-center text-gray-400 text-xs py-4">{t('nutrition.noMeals')}</p>
        )}
      </div>
    </div>
  );
}
