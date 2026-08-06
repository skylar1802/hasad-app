import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTaskStore } from '../../stores/taskStore';

const TIME_OPTIONS = [15, 30, 45, 60, 120];

export default function TaskForm({ task, onSubmit, onClose }) {
  const { t } = useTranslation();
  const categories = useTaskStore((s) => s.categories);
  const [form, setForm] = useState({
    name: '',
    categoryId: categories[0]?.id || 1,
    recurrence: 'daily',
    recurrenceDays: [],
    priority: 'important',
    estimatedMinutes: 30,
    deadline: '23:59',
  });

  useEffect(() => {
    if (task) setForm({ ...task });
  }, [task]);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
    onClose();
  };

  const priorities = [
    { value: 'urgent', label: t('tasks.urgent'), color: 'bg-red-500' },
    { value: 'important', label: t('tasks.important'), color: 'bg-amber-500' },
    { value: 'flexible', label: t('tasks.flexible'), color: 'bg-gray-400' },
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <input
          type="text"
          placeholder={t('tasks.name')}
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          autoFocus
        />

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('tasks.category')}</label>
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
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('tasks.recurrence')}</label>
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
                {t(`tasks.${r}`)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('tasks.priority')}</label>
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

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('tasks.estimatedTime')}</label>
          <div className="flex gap-2 flex-wrap">
            {TIME_OPTIONS.map((m) => (
              <button type="button" key={m}
                onClick={() => set('estimatedMinutes', m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  form.estimatedMinutes === m
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {m >= 60 ? `${m / 60}h` : `${m}m`}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">{t('tasks.deadline')}</label>
          <input
            type="time"
            value={form.deadline}
            onChange={(e) => set('deadline', e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
          />
        </div>
      </div>

      <div className="shrink-0 p-4 border-t border-gray-200 dark:border-gray-800">
        <button type="submit"
          className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm transition-colors">
          {task ? t('tasks.edit') : t('tasks.add')}
        </button>
      </div>
    </form>
  );
}
