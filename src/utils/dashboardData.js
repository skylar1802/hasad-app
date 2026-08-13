import { db } from '../db/database';
import { getLocalDateKey, addDays } from './dateUtils';
import { getHeatmapData } from './heatmapData';

// Weekly buckets, oldest first. Label = short day-month of the week start.
function weekBuckets(weeks) {
  const today = getLocalDateKey();
  const day = new Date(today + 'T00:00:00').getDay();
  const thisWeekStart = addDays(today, -day);
  const buckets = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = addDays(thisWeekStart, -7 * i);
    buckets.push({ start, end: addDays(start, 6) });
  }
  return buckets;
}

function weekLabel(startKey) {
  const [, m, d] = startKey.split('-');
  return `${Number(d)}/${Number(m)}`;
}

export async function getWeeklyXp(weeks = 8) {
  const buckets = weekBuckets(weeks);
  const events = await db.xpEvents
    .where('date')
    .between(buckets[0].start, buckets[buckets.length - 1].end, true, true)
    .toArray();

  return buckets.map(({ start, end }) => ({
    label: weekLabel(start),
    value: events
      .filter((e) => e.date >= start && e.date <= end)
      .reduce((sum, e) => sum + e.amount, 0),
  }));
}

export async function getWorkoutVolume(weeks = 8) {
  const buckets = weekBuckets(weeks);
  const workouts = await db.workouts
    .where('date')
    .between(buckets[0].start, buckets[buckets.length - 1].end, true, true)
    .toArray();
  const workoutIds = new Set(workouts.map((w) => w.id));
  const sets = (await db.workoutSets.toArray()).filter((s) => workoutIds.has(s.workoutId));
  const dateByWorkout = Object.fromEntries(workouts.map((w) => [w.id, w.date]));

  return buckets.map(({ start, end }) => ({
    label: weekLabel(start),
    value: Math.round(
      sets
        .filter((s) => {
          const d = dateByWorkout[s.workoutId];
          return d >= start && d <= end;
        })
        .reduce((sum, s) => sum + (s.weightKg || 0) * (s.reps || 0), 0)
    ),
  }));
}

export async function getCompletionSeries(habits, days = 30) {
  const data = await getHeatmapData(habits, days);
  return data.map((d) => ({
    label: d.date.slice(5).replace('-', '/'),
    value: d.rate == null ? 0 : Math.round(d.rate * 100),
  }));
}

export async function getWaterSeries(days = 14) {
  const end = getLocalDateKey();
  const start = addDays(end, -(days - 1));
  const logs = await db.waterLogs.where('date').between(start, end, true, true).toArray();
  const byDate = Object.fromEntries(logs.map((l) => [l.date, l.cups]));

  const series = [];
  let cur = start;
  while (cur <= end) {
    series.push({ label: cur.slice(8), value: byDate[cur] || 0 });
    cur = addDays(cur, 1);
  }
  return series;
}

export async function getSummary() {
  const player = await db.player.toCollection().first();
  const streaks = await db.streaks.toArray();
  const bestStreak = streaks.reduce((best, s) => Math.max(best, s.longestDays), 0);
  const totalCompletions = await db.habitCompletions.count();
  return {
    level: player?.level ?? 1,
    xp: player?.xp ?? 0,
    stage: player?.stage ?? 1,
    bestStreak,
    totalCompletions,
  };
}
