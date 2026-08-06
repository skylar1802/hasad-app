import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import TaskCard from '../components/Task/TaskCard';
import ProgressBar from '../components/Common/ProgressBar';
import Toast from '../components/Common/Toast';
import { useTodayTasks } from '../hooks/useTodayTasks';
import { getRandomQuote } from '../utils/quotes';

export default function Home() {
  const { t } = useTranslation();
  const { todayTasks, completedIds, completeTask, doneCount, timeAlert } = useTodayTasks();
  const [toast, setToast] = useState('');
  const [lastQuote, setLastQuote] = useState('');

  const handleComplete = async (taskId) => {
    await completeTask(taskId);
    const newDone = doneCount + 1;
    const category = newDone === todayTasks.length ? 'allDone' : 'taskDone';
    const quote = getRandomQuote(category, lastQuote);
    setLastQuote(quote);
    setToast(quote);
  };

  return (
    <PageLayout title={t('home.today')}>
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {t('home.progress', { done: doneCount, total: todayTasks.length })}
          </span>
          <span className="text-xs text-gray-400">{Math.round((doneCount / (todayTasks.length || 1)) * 100)}%</span>
        </div>
        <ProgressBar value={doneCount} max={todayTasks.length} />
      </div>

      {timeAlert?.overloaded && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-700 dark:text-red-300">
          {t('home.timeAlert', { needed: timeAlert.needed, available: timeAlert.available })}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {todayTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            completed={completedIds.has(task.id)}
            onComplete={handleComplete}
          />
        ))}
        {todayTasks.length === 0 && (
          <p className="text-center text-gray-400 py-12 text-sm">{t('home.allDone')}</p>
        )}
      </div>

      <Toast message={toast} onClose={() => setToast('')} />
    </PageLayout>
  );
}
