import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { useHabitStore } from '../habitStore';
import { usePlayerStore } from '../playerStore';
import { useStreakStore } from '../streakStore';
import { getLocalDateKey, addDays } from '../../utils/dateUtils';

describe('habitStore.completeHabit — the integration chain', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.player.add({ xp: 0, level: 1, stage: 1, heroName: '' });
    await db.habits.add({
      id: 1, name: 'صلاة الفجر', categoryId: 1, recurrence: 'daily',
      recurrenceDays: [], priority: 'important', createdAt: '2026-01-01T00:00:00.000Z',
    });
    useHabitStore.setState({ habits: [], categories: [] });
    usePlayerStore.setState({ player: null, items: [] });
    useStreakStore.setState({ streaks: [] });
  });

  it('writes completion + streak + XP in one chain', async () => {
    const result = await useHabitStore.getState().completeHabit(1);

    expect(result.amount).toBe(15); // important
    expect(result.newDays).toBe(1);

    const completions = await db.habitCompletions.toArray();
    expect(completions).toHaveLength(1);
    expect(completions[0].date).toBe(getLocalDateKey());

    const streak = await db.streaks.where('habitId').equals(1).first();
    expect(streak.currentDays).toBe(1);

    const player = await db.player.toCollection().first();
    expect(player.xp).toBe(15);
  });

  it('double-completing the same day is a no-op', async () => {
    await useHabitStore.getState().completeHabit(1);
    const second = await useHabitStore.getState().completeHabit(1);

    expect(second).toBeNull();
    expect(await db.habitCompletions.count()).toBe(1);
    expect((await db.player.toCollection().first()).xp).toBe(15);
  });

  it('awards milestone XP exactly once when crossing 7 days', async () => {
    await db.streaks.add({
      habitId: 1, currentDays: 6, longestDays: 6,
      lastCompletedDate: addDays(getLocalDateKey(), -1),
      milestoneReached: null, xpMilestonesAwarded: [],
    });

    const result = await useHabitStore.getState().completeHabit(1);

    expect(result.newMilestone).toBe(7);
    expect(result.amount).toBe(15 + 50);

    const events = await db.xpEvents.toArray();
    expect(events.map((e) => e.source).sort()).toEqual(['habit', 'milestone']);
  });

  it('uses priority-scaled XP', async () => {
    await db.habits.add({
      id: 2, name: 'قراءة', categoryId: 6, recurrence: 'daily',
      recurrenceDays: [], priority: 'urgent', createdAt: '2026-01-01T00:00:00.000Z',
    });
    const result = await useHabitStore.getState().completeHabit(2);
    expect(result.amount).toBe(20);
  });

  it('deleteHabit removes completions and streaks too', async () => {
    await useHabitStore.getState().completeHabit(1);
    await useHabitStore.getState().deleteHabit(1);
    expect(await db.habitCompletions.count()).toBe(0);
    expect(await db.streaks.count()).toBe(0);
  });

  it('uncompleteHabit undoes completion, streak and XP exactly', async () => {
    await db.streaks.add({
      habitId: 1, currentDays: 6, longestDays: 6,
      lastCompletedDate: addDays(getLocalDateKey(), -1), milestoneReached: null, xpMilestonesAwarded: [],
    });

    const done = await useHabitStore.getState().completeHabit(1);
    expect(done.newMilestone).toBe(7);
    expect((await db.player.toCollection().first()).xp).toBeGreaterThan(0);

    expect(await useHabitStore.getState().uncompleteHabit(1)).toBe(true);
    expect(await db.habitCompletions.count()).toBe(0);
    const streak = await db.streaks.where('habitId').equals(1).first();
    expect(streak.currentDays).toBe(6);
    expect(streak.xpMilestonesAwarded).toEqual([]);
    expect((await db.player.toCollection().first()).xp).toBe(0);

    // Completing again re-awards everything (no dedupe leftovers).
    const again = await useHabitStore.getState().completeHabit(1);
    expect(again.amount).toBe(15 + 50);
  });
});
