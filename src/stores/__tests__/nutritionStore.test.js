import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { useNutritionStore } from '../nutritionStore';
import { usePlayerStore } from '../playerStore';
import { useSettingsStore } from '../settingsStore';

describe('nutritionStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.player.add({ xp: 0, level: 1, stage: 1, heroName: '' });
    await db.settings.add({ language: 'ar', theme: 'system', waterGoal: 3, onboardingCompleted: true });
    useSettingsStore.setState({ waterGoal: 3 });
    useNutritionStore.setState({ todayWater: null, todayMeals: [] });
    usePlayerStore.setState({ player: null, items: [] });
  });

  it('awards water-goal XP once, even if cups bounce below and back', async () => {
    const store = useNutritionStore.getState();
    await store.addWaterCup(1);
    await store.addWaterCup(1);
    const third = await store.addWaterCup(1);
    expect(third.amount).toBe(15);

    await store.addWaterCup(-1);
    const again = await store.addWaterCup(1);
    expect(again).toBeNull();

    expect((await db.player.toCollection().first()).xp).toBe(15);
  });

  it('cups never go below zero and one row per day', async () => {
    const store = useNutritionStore.getState();
    await store.addWaterCup(-1);
    await store.addWaterCup(1);
    const rows = await db.waterLogs.toArray();
    expect(rows).toHaveLength(1);
    expect(rows[0].cups).toBe(1);
  });

  it('meal XP caps at 4 per day', async () => {
    const store = useNutritionStore.getState();
    for (let i = 0; i < 4; i++) {
      const r = await store.addMeal({ name: `وجبة ${i}`, mealType: 'snack', rating: 'normal' });
      expect(r.amount).toBe(5);
    }
    const fifth = await store.addMeal({ name: 'وجبة 5', mealType: 'snack', rating: 'normal' });
    expect(fifth).toBeNull();

    expect(await db.meals.count()).toBe(5);
    expect((await db.player.toCollection().first()).xp).toBe(20);
  });
});
