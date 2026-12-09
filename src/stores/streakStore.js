import { create } from 'zustand';
import { db } from '../db/database';
import { getLocalDateKey, addDays } from '../utils/dateUtils';
import { habitsScheduledOn } from '../utils/habitSchedule';

const MILESTONE_DAYS = [7, 21, 45, 66];
export const FREEZE_COOLDOWN_DAYS = 7;

// The `count` most recent days before `today` on which the habit is
// scheduled. A missing habit (or bad data) is treated as daily.
export function previousScheduledDays(habit, today, count) {
  const days = [];
  const probe = habit && habit.recurrence ? { ...habit, createdAt: undefined } : { recurrence: 'daily' };
  for (let i = 1; i <= 62 && days.length < count; i++) {
    const d = addDays(today, -i);
    if (habitsScheduledOn(d, [probe]).length > 0) days.push(d);
  }
  return days;
}

export const useStreakStore = create((set) => ({
  streaks: [],

  loadStreaks: async () => {
    const streaks = await db.streaks.toArray();
    set({ streaks });
  },

  // Returns { newDays, newMilestone, usedFreeze, snapshot }.
  // newMilestone is a threshold (7/21/45/66) the first time it is crossed AND
  // not yet XP-awarded, so the caller can grant milestone XP exactly once.
  // `snapshot` is the streak row as it was before this call (null if none),
  // so a completion can be undone exactly.
  //
  // "Consecutive" means the habit's previous SCHEDULED day, not yesterday —
  // weekly/monthly habits used to reset to 1 every time. One missed scheduled
  // day is forgiven by a streak freeze, at most once every 7 days.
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
        lastFreezeDate: null,
      });
      return { newDays: 1, newMilestone: null, usedFreeze: false, snapshot: null };
    }

    if (streak.lastCompletedDate === today) {
      return { newDays: streak.currentDays, newMilestone: null, usedFreeze: false, snapshot: null };
    }

    const habit = await db.habits.get(habitId);
    const [prev1, prev2] = previousScheduledDays(habit, today, 2);
    const last = streak.lastCompletedDate;
    const freezeAvailable = !streak.lastFreezeDate || streak.lastFreezeDate <= addDays(today, -FREEZE_COOLDOWN_DAYS);

    let usedFreeze = false;
    let isConsecutive = !prev1 || last >= prev1;
    if (!isConsecutive && prev2 && last >= prev2 && freezeAvailable) {
      isConsecutive = true;
      usedFreeze = true;
    }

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
      lastFreezeDate: usedFreeze ? today : (streak.lastFreezeDate ?? null),
    });

    return { newDays, newMilestone, usedFreeze, snapshot: streak };
  },

  // Puts a streak back exactly as a snapshot from updateStreak left it.
  restoreStreak: async (habitId, snapshot) => {
    await db.streaks.where('habitId').equals(habitId).delete();
    if (snapshot) await db.streaks.add(snapshot);
  },

  getHabitStreak: async (habitId) => {
    return await db.streaks.where('habitId').equals(habitId).first();
  },
}));
