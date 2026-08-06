import { useState, useEffect, useCallback } from 'react';
import { useTaskStore } from '../stores/taskStore';
import { calculateTimeAlert } from '../utils/timeManager';

export function useTodayTasks() {
  const { tasks, loadTasks, completeTask, getTodayCompletions } = useTaskStore();
  const [completedIds, setCompletedIds] = useState(new Set());

  const loadCompletions = useCallback(async () => {
    const completions = await getTodayCompletions();
    setCompletedIds(new Set(completions.map((c) => c.taskId)));
  }, [getTodayCompletions]);

  useEffect(() => {
    loadTasks().then(loadCompletions);
  }, [loadTasks, loadCompletions]);

  const todayTasks = tasks
    .filter((t) => {
      if (t.recurrence === 'daily') return true;
      if (t.recurrence === 'weekly') {
        const day = new Date().getDay();
        return (t.recurrenceDays || []).includes(day);
      }
      if (t.recurrence === 'monthly') {
        const date = new Date().getDate();
        return (t.recurrenceDays || []).includes(date);
      }
      return false;
    })
    .sort((a, b) => {
      const order = { urgent: 0, important: 1, flexible: 2 };
      return order[a.priority] - order[b.priority];
    });

  const handleComplete = async (taskId) => {
    if (completedIds.has(taskId)) return;
    await completeTask(taskId);
    await loadCompletions();
  };

  const doneCount = todayTasks.filter((t) => completedIds.has(t.id)).length;
  const completionRate = todayTasks.length > 0 ? doneCount / todayTasks.length : 0;
  const timeAlert = calculateTimeAlert(todayTasks, completedIds);

  return { todayTasks, completedIds, completeTask: handleComplete, completionRate, doneCount, timeAlert };
}
