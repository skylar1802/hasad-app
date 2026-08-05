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
      'badges', 'castle', 'categories', 'cityBuildings',
      'punishments', 'settings', 'streaks', 'taskCompletions', 'tasks',
    ]);
  });

  it('can add and retrieve a task', async () => {
    const id = await db.tasks.add({
      name: 'صلاة الفجر',
      categoryId: 1,
      recurrence: 'daily',
      recurrenceDays: [],
      priority: 'urgent',
      estimatedMinutes: 10,
      deadline: '05:30',
      createdAt: new Date().toISOString(),
    });
    const task = await db.tasks.get(id);
    expect(task.name).toBe('صلاة الفجر');
    expect(task.priority).toBe('urgent');
  });
});
