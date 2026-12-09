import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../database';

describe('database', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('has all required tables', () => {
    const tableNames = db.tables.map((t) => t.name).sort();
    expect(tableNames).toEqual([
      'battles', 'categories', 'exercises', 'habitCompletions', 'habits',
      'items', 'meals', 'personalRecords', 'player', 'settings', 'streaks',
      'waterLogs', 'workoutSets', 'workouts', 'xpEvents',
    ]);
  });

  it('can add and retrieve a habit', async () => {
    const id = await db.habits.add({
      name: 'صلاة الفجر',
      categoryId: 1,
      recurrence: 'daily',
      recurrenceDays: [],
      priority: 'urgent',
      createdAt: new Date().toISOString(),
    });
    const habit = await db.habits.get(id);
    expect(habit.name).toBe('صلاة الفجر');
    expect(habit.priority).toBe('urgent');
  });

  it('enforces one water log per date but allows a battle retry', async () => {
    await db.waterLogs.add({ date: '2026-08-13', cups: 3, goal: 8, goalXpAwarded: false });
    await expect(
      db.waterLogs.add({ date: '2026-08-13', cups: 1, goal: 8, goalXpAwarded: false })
    ).rejects.toThrow();

    await db.battles.add({ date: '2026-08-13', stage: 1, isBoss: false, result: 'lost' });
    await db.battles.add({ date: '2026-08-13', stage: 1, isBoss: false, result: 'lost' });
    expect(await db.battles.where('date').equals('2026-08-13').count()).toBe(2);
  });
});
