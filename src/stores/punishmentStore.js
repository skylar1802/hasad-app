import { create } from 'zustand';
import { db } from '../db/database';
import { assignPunishment } from '../utils/punishmentEngine';
import { CATEGORY_TO_PUNISHMENT_KEY } from '../utils/punishmentData';
import { useSettingsStore } from './settingsStore';

export const usePunishmentStore = create((set, get) => ({
  pending: [],
  completed: [],

  loadPunishments: async () => {
    const all = await db.punishments.toArray();
    set({
      pending: all.filter((p) => p.status === 'pending'),
      completed: all.filter((p) => p.status === 'completed'),
    });
  },

  checkMissedTasks: async () => {
    const tasks = await db.tasks.toArray();
    const today = new Date().toISOString().split('T')[0];
    const completions = await db.taskCompletions.toArray();
    const todayCompletionTaskIds = new Set(
      completions.filter((c) => c.completedAt.startsWith(today)).map((c) => c.taskId)
    );

    const existingPunishments = await db.punishments.toArray();
    const todayPunishmentTaskIds = new Set(
      existingPunishments.filter((p) => p.assignedAt.startsWith(today)).map((p) => p.taskId)
    );

    const now = new Date();
    const difficulty = useSettingsStore.getState().difficulty;

    for (const task of tasks) {
      if (todayCompletionTaskIds.has(task.id)) continue;
      if (todayPunishmentTaskIds.has(task.id)) continue;

      // Skip tasks not scheduled for today
      if (task.recurrence === 'weekly') {
        const day = new Date().getDay();
        if (!(task.recurrenceDays || []).includes(day)) continue;
      }
      if (task.recurrence === 'monthly') {
        const date = new Date().getDate();
        if (!(task.recurrenceDays || []).includes(date)) continue;
      }

      const [h, m] = task.deadline.split(':').map(Number);
      const deadline = new Date();
      deadline.setHours(h, m, 0, 0);

      if (now <= deadline) continue;

      const categories = await db.categories.toArray();
      const cat = categories.find((c) => c.id === task.categoryId);
      const catKey = cat ? CATEGORY_TO_PUNISHMENT_KEY[cat.buildingType] || 'sports' : 'sports';

      const pastMisses = existingPunishments.filter((p) => p.taskId === task.id).length;
      const lastPunishment = existingPunishments.filter((p) => p.taskId === task.id).pop();

      const punishment = assignPunishment(catKey, difficulty, pastMisses + 1, lastPunishment?.description || '');

      await db.punishments.add({
        taskId: task.id,
        ...punishment,
        status: 'pending',
        assignedAt: new Date().toISOString(),
        completedAt: null,
      });
    }

    await get().loadPunishments();
  },

  completePunishment: async (id) => {
    await db.punishments.update(id, {
      status: 'completed',
      completedAt: new Date().toISOString(),
    });
    await get().loadPunishments();
  },
}));
