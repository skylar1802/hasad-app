import { create } from 'zustand';
import { db } from '../db/database';

export const useStreakStore = create((set) => ({
  streaks: [],

  loadStreaks: async () => {
    const streaks = await db.streaks.toArray();
    set({ streaks });
  },

  updateStreak: async (taskId) => {
    const today = new Date().toISOString().split('T')[0];
    let streak = await db.streaks.where('taskId').equals(taskId).first();

    if (!streak) {
      await db.streaks.add({
        taskId,
        currentDays: 1,
        longestDays: 1,
        lastCompletedDate: today,
        milestoneReached: null,
      });
    } else if (streak.lastCompletedDate === today) {
      return;
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const isConsecutive = streak.lastCompletedDate === yesterdayStr;
      const newDays = isConsecutive ? streak.currentDays + 1 : 1;
      const newLongest = Math.max(streak.longestDays, newDays);

      let milestoneReached = streak.milestoneReached;
      const milestoneThresholds = [7, 21, 45, 66];
      for (const threshold of milestoneThresholds) {
        if (newDays >= threshold && (!milestoneReached || milestoneReached < threshold)) {
          milestoneReached = threshold;
        }
      }

      await db.streaks.update(streak.id, {
        currentDays: newDays,
        longestDays: newLongest,
        lastCompletedDate: today,
        milestoneReached,
      });
    }
  },

  getTaskStreak: async (taskId) => {
    return await db.streaks.where('taskId').equals(taskId).first();
  },
}));
