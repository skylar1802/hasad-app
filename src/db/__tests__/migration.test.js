import Dexie from 'dexie';
import { describe, it, expect, beforeAll } from 'vitest';
import { getLocalDateKey } from '../../utils/dateUtils';

// Builds a real v1 database on disk (fake-indexeddb), then opens the app's
// db module on top of it so the v2 upgrade + v3 drops actually run.

const V1_SCHEMA = {
  tasks: '++id, categoryId, recurrence, priority, createdAt',
  taskCompletions: '++id, taskId, completedAt',
  punishments: '++id, taskId, status, assignedAt',
  categories: '++id, isDefault',
  streaks: '++id, taskId',
  badges: '++id, type, earnedAt',
  cityBuildings: '++id, categoryId',
  castle: '++id',
  settings: '++id',
};

describe('v1 → v3 migration', () => {
  let db;
  const completedAt = new Date(2026, 5, 10, 22, 0).toISOString();

  beforeAll(async () => {
    await Dexie.delete('hasad');

    const v1 = new Dexie('hasad');
    v1.version(1).stores(V1_SCHEMA);
    await v1.open();
    await v1.table('tasks').bulkAdd([
      {
        id: 1, name: 'صلاة الفجر', categoryId: 2, recurrence: 'daily',
        recurrenceDays: [], priority: 'urgent', estimatedMinutes: 10,
        deadline: '05:30', createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 7, name: 'قراءة', categoryId: 6, recurrence: 'weekly',
        recurrenceDays: [1, 3], priority: 'flexible', estimatedMinutes: 20,
        deadline: '21:00', createdAt: '2026-02-01T00:00:00.000Z',
      },
    ]);
    await v1.table('taskCompletions').add({ id: 1, taskId: 1, completedAt, actualMinutes: 8 });
    await v1.table('streaks').bulkAdd([
      { id: 1, taskId: 1, currentDays: 30, longestDays: 30, lastCompletedDate: '2026-06-10', milestoneReached: 21 },
      { id: 2, taskId: 7, currentDays: 2, longestDays: 5, lastCompletedDate: '2026-06-09', milestoneReached: null },
    ]);
    await v1.table('punishments').add({ taskId: 1, status: 'pending', assignedAt: completedAt });
    v1.close();

    ({ db } = await import('../database'));
    await db.open();
  });

  it('drops the old tables', () => {
    const names = db.tables.map((t) => t.name);
    for (const gone of ['tasks', 'taskCompletions', 'punishments', 'cityBuildings', 'castle', 'badges']) {
      expect(names).not.toContain(gone);
    }
  });

  it('migrates tasks to habits preserving ids, dropping deadline fields', async () => {
    const habits = await db.habits.toArray();
    expect(habits.map((h) => h.id).sort()).toEqual([1, 7]);
    const fajr = await db.habits.get(1);
    expect(fajr.name).toBe('صلاة الفجر');
    expect(fajr.deadline).toBeUndefined();
    expect(fajr.estimatedMinutes).toBeUndefined();
  });

  it('migrates completions with a local date key', async () => {
    const comp = await db.habitCompletions.get(1);
    expect(comp.habitId).toBe(1);
    expect(comp.taskId).toBeUndefined();
    expect(comp.date).toBe(getLocalDateKey(new Date(completedAt)));
  });

  it('migrates streaks to habitId and marks past milestones as XP-awarded', async () => {
    const s1 = await db.streaks.get(1);
    expect(s1.habitId).toBe(1);
    expect(s1.taskId).toBeUndefined();
    expect(s1.xpMilestonesAwarded).toEqual([7, 21]);
    const s2 = await db.streaks.get(2);
    expect(s2.xpMilestonesAwarded).toEqual([]);
  });
});
