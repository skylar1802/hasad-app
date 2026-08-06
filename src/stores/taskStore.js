import { create } from 'zustand';
import { db } from '../db/database';

export const useTaskStore = create((set) => ({
  tasks: [],
  categories: [],

  loadTasks: async () => {
    const tasks = await db.tasks.toArray();
    set({ tasks });
  },

  loadCategories: async () => {
    const categories = await db.categories.toArray();
    set({ categories });
  },

  addTask: async (data) => {
    await db.tasks.add({ ...data, createdAt: new Date().toISOString() });
  },

  updateTask: async (id, data) => {
    await db.tasks.update(id, data);
  },

  deleteTask: async (id) => {
    await db.tasks.delete(id);
    await db.taskCompletions.where('taskId').equals(id).delete();
    await db.streaks.where('taskId').equals(id).delete();
  },

  addCategory: async (data) => {
    await db.categories.add({ ...data, isDefault: false });
  },
}));
