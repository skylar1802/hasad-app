import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { buildUserContext, getApiKey, setApiKey } from '../coach';
import { getLocalDateKey } from '../../utils/dateUtils';

describe('coach', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    localStorage.clear();
  });

  it('builds a context with habits, today status and streaks', async () => {
    await db.categories.add({ id: 1, name: 'قراءة', icon: 'reading' });
    await db.player.add({ xp: 120, level: 2, stage: 3, heroName: 'سيف' });
    await db.habits.add({ id: 1, name: 'قراءة ١٠ صفحات', categoryId: 1, recurrence: 'daily', recurrenceDays: [], priority: 'important', createdAt: '2026-01-01T00:00:00.000Z' });
    await db.streaks.add({ habitId: 1, currentDays: 4, longestDays: 9, lastCompletedDate: getLocalDateKey() });
    await db.habitCompletions.add({ habitId: 1, date: getLocalDateKey(), completedAt: new Date().toISOString() });

    const ctx = await buildUserContext();
    expect(ctx).toContain('سيف');
    expect(ctx).toContain('المستوى 2');
    expect(ctx).toContain('قراءة ١٠ صفحات');
    expect(ctx).toContain('سلسلة 4 يوم');
    expect(ctx).toContain('أُنجزت اليوم');
    expect(ctx).toContain('تقدّم اليوم: 1 من 1');
  });

  it('stores the API key locally and can clear it', () => {
    setApiKey('  sk-ant-test  ');
    expect(getApiKey()).toBe('sk-ant-test');
    setApiKey('');
    expect(getApiKey()).toBe('');
  });
});
