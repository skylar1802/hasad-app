import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { useStreakStore } from '../streakStore';

// Dates computed relative to the real clock (same convention as
// punishmentStore.test.js's timeLabel helper) so the suite stays correct
// no matter when it actually runs, without faking system time (Dexie/
// fake-indexeddb transactions rely on real timer/microtask scheduling).
function isoDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}
const today = () => isoDate(0);
const yesterday = () => isoDate(-1);
const twoDaysAgo = () => isoDate(-2);

describe('streakStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
    useStreakStore.setState({ streaks: [] });
  });

  describe('updateStreak', () => {
    it('creates a new streak at 1 day when the task has never been completed before', async () => {
      await useStreakStore.getState().updateStreak(1);

      const streak = await db.streaks.where('taskId').equals(1).first();
      expect(streak.currentDays).toBe(1);
      expect(streak.longestDays).toBe(1);
      expect(streak.lastCompletedDate).toBe(today());
      expect(streak.milestoneReached).toBeNull();
    });

    it('is a no-op when the task was already completed today', async () => {
      await db.streaks.add({
        taskId: 1, currentDays: 3, longestDays: 5,
        lastCompletedDate: today(), milestoneReached: null,
      });

      await useStreakStore.getState().updateStreak(1);

      const all = await db.streaks.where('taskId').equals(1).toArray();
      expect(all.length).toBe(1);
      expect(all[0].currentDays).toBe(3);
      expect(all[0].longestDays).toBe(5);
    });

    it('increments currentDays and longestDays when the previous completion was yesterday', async () => {
      await db.streaks.add({
        taskId: 1, currentDays: 4, longestDays: 4,
        lastCompletedDate: yesterday(), milestoneReached: null,
      });

      await useStreakStore.getState().updateStreak(1);

      const streak = await db.streaks.where('taskId').equals(1).first();
      expect(streak.currentDays).toBe(5);
      expect(streak.longestDays).toBe(5);
      expect(streak.lastCompletedDate).toBe(today());
    });

    it('resets currentDays to 1 after a missed day, but keeps longestDays at its prior max', async () => {
      await db.streaks.add({
        taskId: 1, currentDays: 10, longestDays: 15,
        lastCompletedDate: twoDaysAgo(), milestoneReached: 7,
      });

      await useStreakStore.getState().updateStreak(1);

      const streak = await db.streaks.where('taskId').equals(1).first();
      expect(streak.currentDays).toBe(1);
      expect(streak.longestDays).toBe(15);
      expect(streak.lastCompletedDate).toBe(today());
    });

    it('sets milestoneReached to 7 once currentDays reaches the spark threshold', async () => {
      await db.streaks.add({
        taskId: 1, currentDays: 6, longestDays: 6,
        lastCompletedDate: yesterday(), milestoneReached: null,
      });

      await useStreakStore.getState().updateStreak(1);

      const streak = await db.streaks.where('taskId').equals(1).first();
      expect(streak.currentDays).toBe(7);
      expect(streak.milestoneReached).toBe(7);
    });

    it('keeps a previously reached milestone even after the streak resets', async () => {
      await db.streaks.add({
        taskId: 1, currentDays: 9, longestDays: 9,
        lastCompletedDate: twoDaysAgo(), milestoneReached: 7,
      });

      await useStreakStore.getState().updateStreak(1);

      const streak = await db.streaks.where('taskId').equals(1).first();
      expect(streak.currentDays).toBe(1);
      expect(streak.milestoneReached).toBe(7);
    });

    it('tracks streaks independently per task', async () => {
      await useStreakStore.getState().updateStreak(1);
      await useStreakStore.getState().updateStreak(2);

      const streak1 = await db.streaks.where('taskId').equals(1).first();
      const streak2 = await db.streaks.where('taskId').equals(2).first();
      expect(streak1.currentDays).toBe(1);
      expect(streak2.currentDays).toBe(1);
      expect(streak1.id).not.toBe(streak2.id);
    });
  });

  describe('getTaskStreak', () => {
    it('returns the stored streak row for a task', async () => {
      await db.streaks.add({
        taskId: 42, currentDays: 3, longestDays: 3,
        lastCompletedDate: today(), milestoneReached: null,
      });

      const streak = await useStreakStore.getState().getTaskStreak(42);
      expect(streak.taskId).toBe(42);
      expect(streak.currentDays).toBe(3);
    });

    it('returns undefined when the task has no streak yet', async () => {
      const streak = await useStreakStore.getState().getTaskStreak(999);
      expect(streak).toBeUndefined();
    });
  });

  describe('loadStreaks', () => {
    it('populates streaks state from the database', async () => {
      await useStreakStore.getState().updateStreak(1);
      await useStreakStore.getState().updateStreak(2);

      await useStreakStore.getState().loadStreaks();

      expect(useStreakStore.getState().streaks.length).toBe(2);
    });
  });
});
