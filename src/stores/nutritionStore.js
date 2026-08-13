import { create } from 'zustand';
import { db } from '../db/database';
import { getLocalDateKey } from '../utils/dateUtils';
import { XP } from '../game/xpConfig';
import { usePlayerStore } from './playerStore';
import { useSettingsStore } from './settingsStore';

export const useNutritionStore = create((set, get) => ({
  todayWater: null,
  todayMeals: [],

  loadToday: async () => {
    const date = getLocalDateKey();
    const todayWater = (await db.waterLogs.where('date').equals(date).first()) || null;
    const todayMeals = await db.meals.where('date').equals(date).toArray();
    set({ todayWater, todayMeals });
  },

  // Water goal XP is awarded once per day even if cups bounce below the goal
  // afterwards (goalXpAwarded stays true on the day's row).
  addWaterCup: async (delta = 1) => {
    const date = getLocalDateKey();
    const goal = useSettingsStore.getState().waterGoal || 8;
    let row = await db.waterLogs.where('date').equals(date).first();

    if (!row) {
      const id = await db.waterLogs.add({
        date, cups: 0, goal, goalXpAwarded: false,
      });
      row = await db.waterLogs.get(id);
    }

    const cups = Math.max(0, row.cups + delta);
    await db.waterLogs.update(row.id, { cups });

    let xpResult = null;
    if (cups >= goal && !row.goalXpAwarded) {
      await db.waterLogs.update(row.id, { goalXpAwarded: true });
      xpResult = await usePlayerStore.getState().awardXp({
        source: 'water', amount: XP.waterGoal, refId: row.id, dedupe: true,
      });
    }

    await get().loadToday();
    return xpResult;
  },

  addMeal: async ({ name, mealType, rating }) => {
    const date = getLocalDateKey();
    await db.meals.add({
      date, name, mealType, rating, loggedAt: new Date().toISOString(),
    });

    let xpResult = null;
    const mealXpToday = await db.xpEvents
      .where('date').equals(date)
      .and((e) => e.source === 'meal')
      .count();
    if (mealXpToday < XP.mealMaxPerDay) {
      xpResult = await usePlayerStore.getState().awardXp({
        source: 'meal', amount: XP.meal,
      });
    }

    await get().loadToday();
    return xpResult;
  },

  deleteMeal: async (id) => {
    await db.meals.delete(id);
    await get().loadToday();
  },
}));
