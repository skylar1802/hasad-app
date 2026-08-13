import { db } from '../db/database';
import { getLocalDateKey, addDays, eachDayOfRange } from './dateUtils';
import { completionRateOn } from './habitSchedule';

// Bucket a day's completion rate into 5 intensity levels (GitHub-style).
export function bucketForRate(rate) {
  if (rate == null || rate === 0) return 0;
  if (rate < 0.34) return 1;
  if (rate < 0.67) return 2;
  if (rate < 1) return 3;
  return 4;
}

// Last `days` days of per-day completion data, oldest first.
export async function getHeatmapData(habits, days = 365) {
  const endKey = getLocalDateKey();
  const startKey = addDays(endKey, -(days - 1));

  const completions = await db.habitCompletions
    .where('date')
    .between(startKey, endKey, true, true)
    .toArray();

  const byDate = new Map();
  for (const c of completions) {
    if (!byDate.has(c.date)) byDate.set(c.date, []);
    byDate.get(c.date).push(c);
  }

  return eachDayOfRange(startKey, endKey).map((dateKey) => {
    const { scheduled, completed, rate } = completionRateOn(
      dateKey, habits, byDate.get(dateKey) || []
    );
    return { date: dateKey, scheduled, completed, rate, bucket: bucketForRate(rate) };
  });
}

// Arrange days into GitHub-style week columns (7 rows = Sun..Sat).
export function toWeekColumns(days) {
  if (days.length === 0) return [];
  const weeks = [];
  let week = [];
  const firstDay = new Date(days[0].date + 'T00:00:00').getDay();
  for (let i = 0; i < firstDay; i++) week.push(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
}
