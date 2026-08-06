import { useEffect, useMemo } from 'react';
import { useStreakStore } from '../stores/streakStore';
import { getNextMilestone, getCurrentBadge } from '../utils/milestones';

export function useStreak(taskId) {
  const { streaks, loadStreaks } = useStreakStore();

  useEffect(() => {
    loadStreaks();
  }, [loadStreaks]);

  const streak = useMemo(
    () => streaks.find((s) => s.taskId === taskId) || null,
    [streaks, taskId]
  );

  const currentDays = streak?.currentDays || 0;

  return {
    streak,
    currentDays,
    longestDays: streak?.longestDays || 0,
    nextMilestone: getNextMilestone(currentDays),
    currentBadge: getCurrentBadge(currentDays),
  };
}
