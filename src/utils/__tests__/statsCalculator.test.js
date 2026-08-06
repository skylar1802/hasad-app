import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { calculateStats } from '../statsCalculator';

describe('calculateStats', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
  });

  it('returns zero rates when no tasks exist', async () => {
    const stats = await calculateStats();
    expect(stats.dailyRate).toBe(0);
    expect(stats.categoryRates).toEqual([]);
  });

  it('calculates daily rate correctly', async () => {
    const taskId = await db.tasks.add({
      name: 'test', categoryId: 1, recurrence: 'daily',
      recurrenceDays: [], priority: 'urgent', estimatedMinutes: 10,
      deadline: '23:59', createdAt: new Date().toISOString(),
    });
    await db.taskCompletions.add({
      taskId, completedAt: new Date().toISOString(), actualMinutes: 10,
    });
    const stats = await calculateStats();
    expect(stats.dailyRate).toBe(100);
  });
});
