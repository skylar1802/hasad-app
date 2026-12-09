import { useState, useEffect, useCallback } from 'react';
import { useHabitStore } from '../stores/habitStore';
import { habitsScheduledOn } from '../utils/habitSchedule';
import { getLocalDateKey } from '../utils/dateUtils';

const PRIORITY_ORDER = { urgent: 0, important: 1, flexible: 2 };

export function useTodayHabits() {
  const { habits, loadHabits, completeHabit, uncompleteHabit, getTodayCompletions } = useHabitStore();
  const [completedIds, setCompletedIds] = useState(new Set());

  const loadCompletions = useCallback(async () => {
    const completions = await getTodayCompletions();
    setCompletedIds(new Set(completions.map((c) => c.habitId)));
  }, [getTodayCompletions]);

  useEffect(() => {
    loadHabits().then(loadCompletions);
  }, [loadHabits, loadCompletions]);

  const todayHabits = habitsScheduledOn(getLocalDateKey(), habits)
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  const handleComplete = async (habitId) => {
    if (completedIds.has(habitId)) return null;
    const result = await completeHabit(habitId);
    await loadCompletions();
    return result;
  };

  const handleUncomplete = async (habitId) => {
    if (!completedIds.has(habitId)) return false;
    const ok = await uncompleteHabit(habitId);
    await loadCompletions();
    return ok;
  };

  const doneCount = todayHabits.filter((h) => completedIds.has(h.id)).length;
  const completionRate = todayHabits.length > 0 ? doneCount / todayHabits.length : 0;

  return {
    todayHabits,
    completedIds,
    completeHabit: handleComplete,
    uncompleteHabit: handleUncomplete,
    completionRate,
    doneCount,
    refresh: loadCompletions,
  };
}
