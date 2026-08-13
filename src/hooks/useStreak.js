import { useEffect, useMemo } from 'react';
import { useStreakStore } from '../stores/streakStore';
import { getNextMilestone, getCurrentBadge } from '../utils/milestones';

export function useStreak(habitId) {
  const { streaks, loadStreaks } = useStreakStore();

  useEffect(() => {
    loadStreaks();
  }, [loadStreaks]);

  const streak = useMemo(
    () => streaks.find((s) => s.habitId === habitId) || null,
    [streaks, habitId]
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
