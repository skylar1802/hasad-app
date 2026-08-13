import { create } from 'zustand';
import { db } from '../db/database';
import { getLocalDateKey, getYesterdayKey } from '../utils/dateUtils';

const MILESTONE_DAYS = [7, 21, 45, 66];

export const useStreakStore = create((set) => ({
  streaks: [],

  loadStreaks: async () => {
    const streaks = await db.streaks.toArray();
    set({ streaks });
  },

  // Returns { newDays, newMilestone } — newMilestone is a threshold (7/21/45/66)
  // the first time it is crossed AND not yet XP-awarded, so the caller can
  // grant milestone XP exactly once. Returns null result fields when the
  // streak was already updated today.
  updateStreak: async (habitId) => {
    const today = getLocalDateKey();
    let streak = await db.streaks.where('habitId').equals(habitId).first();

    if (!streak) {
      await db.streaks.add({
        habitId,
        currentDays: 1,
        longestDays: 1,
        lastCompletedDate: today,
        milestoneReached: null,
        xpMilestonesAwarded: [],
      });
      return { newDays: 1, newMilestone: null };
    }

    if (streak.lastCompletedDate === today) {
      return { newDays: streak.currentDays, newMilestone: null };
    }

    const isConsecutive = streak.lastCompletedDate === getYesterdayKey();
    const newDays = isConsecutive ? streak.currentDays + 1 : 1;
    const newLongest = Math.max(streak.longestDays, newDays);

    let milestoneReached = streak.milestoneReached;
    for (const threshold of MILESTONE_DAYS) {
      if (newDays >= threshold && (!milestoneReached || milestoneReached < threshold)) {
        milestoneReached = threshold;
      }
    }

    const awarded = streak.xpMilestonesAwarded || [];
    let newMilestone = null;
    for (const threshold of MILESTONE_DAYS) {
      if (newDays >= threshold && !awarded.includes(threshold)) {
        newMilestone = threshold;
        break;
      }
    }

    await db.streaks.update(streak.id, {
      currentDays: newDays,
      longestDays: newLongest,
      lastCompletedDate: today,
      milestoneReached,
      xpMilestonesAwarded: newMilestone ? [...awarded, newMilestone] : awarded,
    });

    return { newDays, newMilestone };
  },

  getHabitStreak: async (habitId) => {
    return await db.streaks.where('habitId').equals(habitId).first();
  },
}));
