import Dexie from 'dexie';

export const db = new Dexie('hasad');

db.version(1).stores({
  tasks: '++id, categoryId, recurrence, priority, createdAt',
  taskCompletions: '++id, taskId, completedAt',
  punishments: '++id, taskId, status, assignedAt',
  categories: '++id, isDefault',
  streaks: '++id, taskId',
  badges: '++id, type, earnedAt',
  cityBuildings: '++id, categoryId',
  castle: '++id',
  settings: '++id',
});
