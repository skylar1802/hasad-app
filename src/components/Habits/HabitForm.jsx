import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useHabitStore } from '../../stores/habitStore';

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];
const MONTH_DAYS = Array.from({ length: 28 }, (_, i) => i + 1);

export default function HabitForm({ habit, onSubmit, onClose }) {
  const { t } = useTranslation();
  const categories = useHabitStore((s) => s.categories);
  const [form, setForm] = useState({
    name: '',
    categoryId: categories[0]?.id || 1,
    recurrence: 'daily',
    recurrenceDays: [],
    priority: 'important',
  });

  useEffect(() => {
    if (habit) setForm({ ...habit });
  }, [habit]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const toggleDay = (day) => {
    setForm((f) => ({
      ...f,
      recurrenceDays: f.recurrenceDays.includes(day)
        ? f.recurrenceDays.filter((d) => d !== day)
        : [...f.recurrenceDays, day],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
    onClose();
  };

  const priorities = [
    { value: 'urgent', label: t('habits.urgent'), color: 'bg-red-500' },
    { value: 'important', label: t('habits.important'), color: 'bg-amber-500' },
    { value: 'flexible', label: t('habits.flexible'), color: 'bg-gray-400' },
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <input
          type="text"
          placeholder={t('habits.name')}
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          autoFocus
        />

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('habits.category')}</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button type="button" key={cat.id}
                onClick={() => set('categoryId', cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  form.categoryId === cat.id
                    ? 'text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
                style={form.categoryId === cat.id ? { backgroundColor: cat.color } : {}}
              >
                {t(`categories.${cat.icon}`)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('habits.recurrence')}</label>
          <div className="flex gap-2">
            {['daily', 'weekly', 'monthly'].map((r) => (
              <button type="button" key={r}
                onClick={() => set('recurrence', r)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition-colors ${
                  form.recurrence === r
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {t(`habits.${r}`)}
              </button>
            ))}
          </div>
        </div>

        {form.recurrence === 'weekly' && (
          <div className="flex gap-1.5 flex-wrap">
            {WEEKDAYS.map((d) => (
              <button type="button" key={d}
                onClick={() => toggleDay(d)}
                className={`w-9 h-9 rounded-full text-xs font-bold transition-colors ${
                  form.recurrenceDays.includes(d)
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {t(`habits.weekday${d}`)}
              </button>
            ))}
          </div>
        )}

        {form.recurrence === 'monthly' && (
          <div className="flex gap-1.5 flex-wrap">
            {MONTH_DAYS.map((d) => (
              <button type="button" key={d}
                onClick={() => toggleDay(d)}
                className={`w-9 h-9 rounded-lg text-xs font-bold transition-colors ${
                  form.recurrenceDays.includes(d)
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('habits.priority')}</label>
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button type="button" key={p.value}
                onClick={() => set('priority', p.value)}
                className={`flex-1 py-2 rounded-xl text-xs font-medium transition-colors ${
                  form.priority === p.value
                    ? `${p.color} text-white`
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="shrink-0 p-4 border-t border-gray-200 dark:border-gray-800">
        <button type="submit"
          className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm transition-colors">
          {habit ? t('habits.edit') : t('habits.add')}
        </button>
      </div>
    </form>
  );
}
