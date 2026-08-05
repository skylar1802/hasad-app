import { describe, it, expect, beforeEach } from 'vitest';
import { useSettingsStore } from '../settingsStore';
import { db } from '../../db/database';

describe('settingsStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.settings.add({
      difficulty: 'beginner',
      language: 'ar',
      theme: 'system',
      onboardingCompleted: false,
    });
    useSettingsStore.setState({
      difficulty: 'beginner',
      language: 'ar',
      theme: 'system',
      onboardingCompleted: false,
    });
  });

  it('loads settings from database', async () => {
    await useSettingsStore.getState().loadSettings();
    expect(useSettingsStore.getState().language).toBe('ar');
    expect(useSettingsStore.getState().difficulty).toBe('beginner');
  });

  it('persists difficulty change', async () => {
    await useSettingsStore.getState().setDifficulty('advanced');
    expect(useSettingsStore.getState().difficulty).toBe('advanced');
    const stored = await db.settings.toCollection().first();
    expect(stored.difficulty).toBe('advanced');
  });
});
