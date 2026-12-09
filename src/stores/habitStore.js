import { create } from 'zustand';
import { db } from '../db/database';
import { getLocalDateKey } from '../utils/dateUtils';
import { XP } from '../game/xpConfig';
import { usePlayerStore } from './playerStore';
import { useStreakStore } from './streakStore';

export const useHabitStore = create((set) => ({
  habits: [],
  categories: [],

  loadHabits: async () => {
    const habits = await db.habits.toArray();
    set({ habits });
  },

  loadCategories: async () => {
    const categories = await db.categories.toArray();
    set({ categories });
  },

  addHabit: async (data) => {
    await db.habits.add({ ...data, createdAt: new Date().toISOString() });
  },

  updateHabit: async (id, data) => {
    await db.habits.update(id, data);
  },

  deleteHabit: async (id) => {
    await db.habits.delete(id);
    await db.habitCompletions.where('habitId').equals(id).delete();
    await db.streaks.where('habitId').equals(id).delete();
  },

  addCategory: async (data) => {
    await db.categories.add({ ...data, isDefault: false });
  },

  // The integration chain: completion row → streak → XP (habit + milestone).
  // The ONLY writer of habitCompletions. No-op if already completed today.
  completeHabit: async (habitId) => {
    const date = getLocalDateKey();
    const already = await db.habitCompletions
      .where('habitId').equals(habitId)
      .and((c) => c.date === date)
      .count();
    if (already > 0) return null;

    const habit = await db.habits.get(habitId);
    if (!habit) return null;

    const { newDays, newMilestone, usedFreeze, snapshot } = await useStreakStore.getState().updateStreak(habitId);

    await db.habitCompletions.add({
      habitId,
      date,
      completedAt: new Date().toISOString(),
      // Lets a mistaken tap be undone exactly (see uncompleteHabit).
      prevStreak: snapshot,
    });

    const { awardXp } = usePlayerStore.getState();
    const habitXp = XP.habit[habit.priority] ?? XP.habit.flexible;
    let result = await awardXp({ source: 'habit', amount: habitXp, refId: habitId, dedupe: true });

    if (newMilestone) {
      const milestoneResult = await awardXp({
        source: 'milestone',
        amount: XP.milestone[newMilestone],
        refId: habitId,
      });
      result = {
        amount: result.amount + milestoneResult.amount,
        leveledUp: result.leveledUp || milestoneResult.leveledUp,
        newLevel: milestoneResult.newLevel,
      };
    }

    return { ...result, newDays, newMilestone, usedFreeze };
  },

  // Undo today's completion: remove the row, restore the streak as it was,
  // drop today's habit + milestone XP for it, and re-sum the XP ledger.
  uncompleteHabit: async (habitId) => {
    const date = getLocalDateKey();
    const completion = await db.habitCompletions
      .where('habitId').equals(habitId)
      .and((c) => c.date === date)
      .first();
    if (!completion) return false;

    await db.habitCompletions.delete(completion.id);
    if (completion.prevStreak !== undefined) {
      await useStreakStore.getState().restoreStreak(habitId, completion.prevStreak);
    }
    await db.xpEvents
      .where('date').equals(date)
      .and((e) => (e.source === 'habit' || e.source === 'milestone') && e.refId === habitId)
      .delete();
    await usePlayerStore.getState().recomputeXp();
    return true;
  },

  getTodayCompletions: async () => {
    const date = getLocalDateKey();
    return await db.habitCompletions.where('date').equals(date).toArray();
  },
}));
