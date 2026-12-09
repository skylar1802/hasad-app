import Dexie from 'dexie';
import { getLocalDateKey } from '../utils/dateUtils';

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

// v2: add the new tables and migrate old data. Old tables are dropped in v3
// (Dexie cannot rename tables, so migrate-then-drop is the standard pattern).
db.version(2).stores({
  habits: '++id, categoryId, recurrence, priority, createdAt',
  habitCompletions: '++id, habitId, date, completedAt',
  exercises: '++id, kind, muscleGroup, isCustom',
  workouts: '++id, date',
  workoutSets: '++id, workoutId, exerciseId',
  personalRecords: '++id, exerciseId, achievedAt',
  waterLogs: '++id, &date',
  meals: '++id, date',
  player: '++id',
  items: '++id, slot, rarity',
  battles: '++id, &date',
  xpEvents: '++id, date, source, [source+refId+date]',
  streaks: '++id, habitId',
}).upgrade(async (tx) => {
  const MILESTONE_DAYS = [7, 21, 45, 66];

  const tasks = await tx.table('tasks').toArray();
  if (tasks.length > 0) {
    await tx.table('habits').bulkAdd(
      tasks.map(({ deadline, estimatedMinutes, ...t }) => t)
    );
  }

  const completions = await tx.table('taskCompletions').toArray();
  if (completions.length > 0) {
    await tx.table('habitCompletions').bulkAdd(
      completions.map(({ taskId, ...c }) => ({
        ...c,
        habitId: taskId,
        date: getLocalDateKey(new Date(c.completedAt)),
      }))
    );
  }

  await tx.table('streaks').toCollection().modify((s) => {
    s.habitId = s.taskId;
    delete s.taskId;
    // Mark already-reached milestones as XP-awarded so migration grants no
    // retroactive XP windfall.
    s.xpMilestonesAwarded = s.milestoneReached
      ? MILESTONE_DAYS.filter((d) => d <= s.milestoneReached)
      : [];
  });
});

db.version(3).stores({
  tasks: null,
  taskCompletions: null,
  punishments: null,
  cityBuildings: null,
  castle: null,
  badges: null,
});

// v4: a lost battle can be retried once per day, so battles.date is no longer
// unique. The one-win-per-day and two-attempts-per-day rules live in
// playerStore.startBattle / resolveBattle.
db.version(4).stores({
  battles: '++id, date',
});
