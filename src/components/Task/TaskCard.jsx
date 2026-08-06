import { useTranslation } from 'react-i18next';
import { useTaskStore } from '../../stores/taskStore';

const PRIORITY_STYLES = {
  urgent: 'border-s-red-500',
  important: 'border-s-amber-500',
  flexible: 'border-s-gray-400',
};

export default function TaskCard({ task, completed, onComplete, onEdit, onDelete }) {
  const { t } = useTranslation();
  const categories = useTaskStore((s) => s.categories);
  const category = categories.find((c) => c.id === task.categoryId);

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border-s-4 ${PRIORITY_STYLES[task.priority]} shadow-sm`}>
      {onComplete && (
        <button
          onClick={() => onComplete(task.id)}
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
          {task.name}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {category && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: category.color }}>
              {t(`categories.${category.icon}`)}
            </span>
          )}
          <span className="text-[10px] text-gray-400">{task.estimatedMinutes}m</span>
          <span className="text-[10px] text-gray-400">{task.deadline}</span>
        </div>
      </div>
      {onEdit && (
        <div className="flex gap-1">
          <button onClick={() => onEdit(task)} className="text-gray-400 hover:text-amber-500 text-xs p-1">✎</button>
          <button onClick={() => onDelete(task.id)} className="text-gray-400 hover:text-red-500 text-xs p-1">✕</button>
        </div>
      )}
    </div>
  );
}
