import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { useStreakStore } from '../../stores/streakStore';
import { useStreak } from '../useStreak';

describe('useStreak', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
    useStreakStore.setState({ streaks: [] });
  });

  it('returns zeroed streak info and the spark milestone when the task has no streak yet', async () => {
    const { result } = renderHook(() => useStreak(1));

    await waitFor(() => expect(useStreakStore.getState().streaks).toBeDefined());

    expect(result.current.streak).toBeNull();
    expect(result.current.currentDays).toBe(0);
    expect(result.current.longestDays).toBe(0);
    expect(result.current.nextMilestone).toEqual({ days: 7, key: 'spark', badge: 'bronze', remaining: 7 });
    expect(result.current.currentBadge).toBeNull();
  });

  it('reflects the stored streak and computes the next milestone once a streak exists', async () => {
    await db.streaks.add({
      taskId: 1, currentDays: 10, longestDays: 12,
      lastCompletedDate: '2026-01-01', milestoneReached: 7,
    });

    const { result } = renderHook(() => useStreak(1));

    await waitFor(() => expect(result.current.currentDays).toBe(10));
    expect(result.current.longestDays).toBe(12);
    expect(result.current.nextMilestone).toEqual({ days: 21, key: 'launch', badge: 'silver', remaining: 11 });
    expect(result.current.currentBadge).toEqual({ days: 7, key: 'spark', badge: 'bronze' });
  });

  it('only reports the streak matching the requested taskId', async () => {
    await db.streaks.add({
      taskId: 1, currentDays: 5, longestDays: 5,
      lastCompletedDate: '2026-01-01', milestoneReached: null,
    });
    await db.streaks.add({
      taskId: 2, currentDays: 30, longestDays: 30,
      lastCompletedDate: '2026-01-01', milestoneReached: 21,
    });

    const { result } = renderHook(() => useStreak(2));

    await waitFor(() => expect(result.current.currentDays).toBe(30));
    expect(result.current.streak.taskId).toBe(2);
  });
});
