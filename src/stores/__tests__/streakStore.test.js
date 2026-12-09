import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { useStreakStore } from '../streakStore';
import { getLocalDateKey, addDays } from '../../utils/dateUtils';

const today = () => getLocalDateKey();
const yesterday = () => addDays(today(), -1);
const twoDaysAgo = () => addDays(today(), -2);

describe('streakStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    useStreakStore.setState({ streaks: [] });
  });

  describe('updateStreak', () => {
    it('creates a new streak at 1 day and reports no milestone', async () => {
      const result = await useStreakStore.getState().updateStreak(1);

      expect(result).toMatchObject({ newDays: 1, newMilestone: null, usedFreeze: false });
      const streak = await db.streaks.where('habitId').equals(1).first();
      expect(streak.currentDays).toBe(1);
      expect(streak.lastCompletedDate).toBe(today());
      expect(streak.xpMilestonesAwarded).toEqual([]);
    });

    it('is a no-op when already completed today', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 3, longestDays: 5,
        lastCompletedDate: today(), milestoneReached: null, xpMilestonesAwarded: [],
      });

      const result = await useStreakStore.getState().updateStreak(1);

      expect(result).toMatchObject({ newDays: 3, newMilestone: null });
      const all = await db.streaks.where('habitId').equals(1).toArray();
      expect(all.length).toBe(1);
      expect(all[0].currentDays).toBe(3);
    });

    it('increments when the previous completion was yesterday', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 4, longestDays: 4,
        lastCompletedDate: yesterday(), milestoneReached: null, xpMilestonesAwarded: [],
      });

      const result = await useStreakStore.getState().updateStreak(1);

      expect(result.newDays).toBe(5);
      const streak = await db.streaks.where('habitId').equals(1).first();
      expect(streak.longestDays).toBe(5);
    });

    it('forgives one missed day with a freeze, once per week', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 10, longestDays: 15,
        lastCompletedDate: twoDaysAgo(), milestoneReached: 7, xpMilestonesAwarded: [7],
      });

      const result = await useStreakStore.getState().updateStreak(1);
      expect(result.newDays).toBe(11);
      expect(result.usedFreeze).toBe(true);
      const streak = await db.streaks.where('habitId').equals(1).first();
      expect(streak.lastFreezeDate).toBe(today());
    });

    it('resets when the freeze was used within the last week', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 10, longestDays: 15,
        lastCompletedDate: twoDaysAgo(), milestoneReached: 7, xpMilestonesAwarded: [7],
        lastFreezeDate: addDays(today(), -3),
      });

      const result = await useStreakStore.getState().updateStreak(1);
      expect(result.newDays).toBe(1);
    });

    it('counts a weekly habit as consecutive across its off days', async () => {
      const lastWeek = addDays(today(), -7);
      const dow = new Date().getDay();
      await db.habits.add({ id: 5, name: 'w', recurrence: 'weekly', recurrenceDays: [dow], priority: 'important' });
      await db.streaks.add({
        habitId: 5, currentDays: 3, longestDays: 3,
        lastCompletedDate: lastWeek, milestoneReached: null, xpMilestonesAwarded: [],
      });

      const result = await useStreakStore.getState().updateStreak(5);
      expect(result.newDays).toBe(4);
      expect(result.usedFreeze).toBe(false);
    });

    it('resets to 1 after two missed days, keeping longestDays', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 10, longestDays: 15,
        lastCompletedDate: addDays(today(), -3), milestoneReached: 7, xpMilestonesAwarded: [7],
      });

      const result = await useStreakStore.getState().updateStreak(1);

      expect(result.newDays).toBe(1);
      const streak = await db.streaks.where('habitId').equals(1).first();
      expect(streak.longestDays).toBe(15);
      expect(streak.milestoneReached).toBe(7);
    });

    it('reports milestone 7 exactly once and marks it awarded', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 6, longestDays: 6,
        lastCompletedDate: yesterday(), milestoneReached: null, xpMilestonesAwarded: [],
      });

      const result = await useStreakStore.getState().updateStreak(1);

      expect(result).toMatchObject({ newDays: 7, newMilestone: 7 });
      const streak = await db.streaks.where('habitId').equals(1).first();
      expect(streak.xpMilestonesAwarded).toEqual([7]);
    });

    it('does not re-report a milestone that was already XP-awarded (migrated data)', async () => {
      await db.streaks.add({
        habitId: 1, currentDays: 6, longestDays: 20,
        lastCompletedDate: yesterday(), milestoneReached: 7, xpMilestonesAwarded: [7],
      });

      const result = await useStreakStore.getState().updateStreak(1);

      expect(result.newDays).toBe(7);
      expect(result.newMilestone).toBeNull();
    });
  });

  describe('getHabitStreak', () => {
    it('returns the stored streak row', async () => {
      await db.streaks.add({
        habitId: 42, currentDays: 3, longestDays: 3,
        lastCompletedDate: today(), milestoneReached: null, xpMilestonesAwarded: [],
      });

      const streak = await useStreakStore.getState().getHabitStreak(42);
      expect(streak.habitId).toBe(42);
    });

    it('returns undefined when no streak exists', async () => {
      const streak = await useStreakStore.getState().getHabitStreak(999);
      expect(streak).toBeUndefined();
    });
  });
});
