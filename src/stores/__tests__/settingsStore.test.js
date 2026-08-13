import { describe, it, expect, beforeEach } from 'vitest';
import { useSettingsStore } from '../settingsStore';
import { db } from '../../db/database';

describe('settingsStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.settings.add({
      language: 'ar',
      theme: 'system',
      waterGoal: 8,
      onboardingCompleted: false,
    });
    useSettingsStore.setState({
      language: 'ar',
      theme: 'system',
      waterGoal: 8,
      onboardingCompleted: false,
    });
  });

  it('loads settings from database', async () => {
    await useSettingsStore.getState().loadSettings();
    expect(useSettingsStore.getState().language).toBe('ar');
    expect(useSettingsStore.getState().waterGoal).toBe(8);
  });

  it('persists water goal change', async () => {
    await useSettingsStore.getState().setWaterGoal(10);
    expect(useSettingsStore.getState().waterGoal).toBe(10);
    const stored = await db.settings.toCollection().first();
    expect(stored.waterGoal).toBe(10);
  });
});
