import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { seedDatabase } from '../../db/seed';
import { useCityStore } from '../cityStore';

describe('cityStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedDatabase();
  });

  it('loads castle with initial level 1', async () => {
    await useCityStore.getState().loadCity();
    expect(useCityStore.getState().castle.level).toBe(1);
  });

  it('calculates castle level from progress', () => {
    expect(useCityStore.getState().getLevelFromProgress(0)).toBe(1);
    expect(useCityStore.getState().getLevelFromProgress(25)).toBe(2);
    expect(useCityStore.getState().getLevelFromProgress(50)).toBe(3);
    expect(useCityStore.getState().getLevelFromProgress(75)).toBe(4);
    expect(useCityStore.getState().getLevelFromProgress(100)).toBe(5);
  });
});
