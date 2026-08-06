import { db } from '../db/database';

export async function calculateStats() {
  const tasks = await db.tasks.toArray();
  const completions = await db.taskCompletions.toArray();
  const streaks = await db.streaks.toArray();
  const punishments = await db.punishments.toArray();
  const categories = await db.categories.toArray();

  const today = new Date().toISOString().split('T')[0];
  const todayCompletions = completions.filter((c) => c.completedAt.startsWith(today));
  const dailyRate = tasks.length > 0 ? Math.round((todayCompletions.length / tasks.length) * 100) : 0;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekStr = weekAgo.toISOString().split('T')[0];
  const weekCompletions = completions.filter((c) => c.completedAt >= weekStr);
  const weeklyRate = tasks.length > 0 ? Math.round((weekCompletions.length / (tasks.length * 7)) * 100) : 0;

  const categoryRates = categories
    .map((cat) => {
      const catTasks = tasks.filter((t) => t.categoryId === cat.id);
      if (catTasks.length === 0) return null;
      const catCompletions = todayCompletions.filter((c) =>
        catTasks.some((t) => t.id === c.taskId)
      );
      return {
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        rate: Math.round((catCompletions.length / catTasks.length) * 100),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.rate - a.rate);

  const currentStreak = streaks.reduce((max, s) => Math.max(max, s.currentDays || 0), 0);
  const longestStreak = streaks.reduce((max, s) => Math.max(max, s.longestDays || 0), 0);

  const pendingPunishments = punishments.filter((p) => p.status === 'pending').length;
  const completedPunishments = punishments.filter((p) => p.status === 'completed').length;

  return {
    dailyRate,
    weeklyRate,
    categoryRates,
    currentStreak,
    longestStreak,
    punishmentStats: { pending: pendingPunishments, completed: completedPunishments },
  };
}
