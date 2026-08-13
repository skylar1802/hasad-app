import { useTranslation } from 'react-i18next';
import { useHabitStore } from '../../stores/habitStore';
import { useStreakStore } from '../../stores/streakStore';
import { XP } from '../../game/xpConfig';

const PRIORITY_STYLES = {
  urgent: 'border-s-red-500',
  important: 'border-s-amber-500',
  flexible: 'border-s-gray-400',
};

export default function HabitCard({ habit, completed, onComplete, onEdit, onDelete }) {
  const { t } = useTranslation();
  const categories = useHabitStore((s) => s.categories);
  const streaks = useStreakStore((s) => s.streaks);
  const category = categories.find((c) => c.id === habit.categoryId);
  const streak = streaks.find((s) => s.habitId === habit.id);

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border-s-4 ${PRIORITY_STYLES[habit.priority]} shadow-sm`}>
      {onComplete && (
        <button
          onClick={() => onComplete(habit.id)}
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
            completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 dark:border-gray-600'
          }`}
        >
          {completed && '✓'}
        </button>
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}>
          {habit.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {category && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: category.color }}>
              {t(`categories.${category.icon}`)}
            </span>
          )}
          {streak?.currentDays > 0 && (
            <span className="text-[10px] text-orange-500 font-bold">🔥 {streak.currentDays}</span>
          )}
          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold">
            +{XP.habit[habit.priority] ?? XP.habit.flexible} XP
          </span>
        </div>
      </div>
      {onEdit && (
        <div className="flex gap-1">
          <button onClick={() => onEdit(habit)} className="text-gray-400 hover:text-amber-500 text-xs p-1">✎</button>
          <button onClick={() => onDelete(habit.id)} className="text-gray-400 hover:text-red-500 text-xs p-1">✕</button>
        </div>
      )}
    </div>
  );
}
