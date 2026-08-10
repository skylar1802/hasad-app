import { create } from 'zustand';
import { db } from '../db/database';

export const useCityStore = create((set, get) => ({
  castle: { level: 1, progress: 0 },
  buildings: [],
  badges: [],

  getLevelFromProgress: (progress) => {
    if (progress >= 100) return 5;
    if (progress >= 75) return 4;
    if (progress >= 50) return 3;
    if (progress >= 25) return 2;
    return 1;
  },

  loadCity: async () => {
    const castle = await db.castle.toCollection().first();
    const rawBuildings = await db.cityBuildings.toArray();
    const categories = await db.categories.toArray();
    const badges = await db.badges.toArray();

    const buildings = rawBuildings.map((b) => {
      const cat = categories.find((c) => c.id === b.categoryId);
      return { ...b, buildingType: cat?.buildingType, icon: cat?.icon };
    });

    set({
      castle: castle || { level: 1, progress: 0 },
      buildings,
      badges,
    });
  },

  updateCityProgress: async () => {
    const today = new Date().toISOString().split('T')[0];
    const completions = await db.taskCompletions.toArray();
    const todayCompletions = completions.filter((c) => c.completedAt.startsWith(today));
    const tasks = await db.tasks.toArray();

    if (tasks.length === 0) return;

    const todayRate = Math.round((todayCompletions.length / tasks.length) * 100);

    const castle = await db.castle.toCollection().first();
    if (castle) {
      const isNewDay = castle.lastProgressDate !== today;
      const baseProgress = isNewDay ? castle.progress : (castle.baseProgress ?? castle.progress);
      const increment = Math.round(todayRate / 20);
      const newProgress = Math.min(100, baseProgress + increment);
      const newLevel = get().getLevelFromProgress(newProgress);
      await db.castle.update(castle.id, {
        progress: newProgress,
        level: newLevel,
        overallCompletionRate: todayRate,
        lastProgressDate: today,
        baseProgress: isNewDay ? castle.progress : baseProgress,
      });
    }

    const categories = await db.categories.toArray();
    for (const cat of categories) {
      const catTasks = tasks.filter((t) => t.categoryId === cat.id);
      if (catTasks.length === 0) continue;

      const catCompletions = todayCompletions.filter((c) =>
        catTasks.some((t) => t.id === c.taskId)
      );
      const catRate = Math.round((catCompletions.length / catTasks.length) * 100);

      let building = await db.cityBuildings.where('categoryId').equals(cat.id).first();
      if (!building) {
        await db.cityBuildings.add({ categoryId: cat.id, level: 1, progress: 0 });
        building = await db.cityBuildings.where('categoryId').equals(cat.id).first();
      }

      const isNewDay = building.lastProgressDate !== today;
      const baseProgress = isNewDay ? building.progress : (building.baseProgress ?? building.progress);
      const increment = Math.round(catRate / 20);
      const newProgress = Math.min(100, baseProgress + increment);
      const newLevel = get().getLevelFromProgress(newProgress);
      await db.cityBuildings.update(building.id, {
        progress: newProgress,
        level: newLevel,
        lastProgressDate: today,
        baseProgress: isNewDay ? building.progress : baseProgress,
      });
    }

    await get().loadCity();
  },
}));
