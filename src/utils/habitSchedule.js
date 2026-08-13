import { dateFromKey, getLocalDateKey } from './dateUtils';

// Which habits are scheduled on a given local date key. Shared by the
// today-view, the heatmap, and the battle "weakened" check so they can never
// disagree. Days before a habit existed don't count against it.
export function habitsScheduledOn(dateKey, habits) {
  const date = dateFromKey(dateKey);
  return habits.filter((h) => {
    if (h.createdAt && getLocalDateKey(new Date(h.createdAt)) > dateKey) return false;
    if (h.recurrence === 'daily') return true;
    if (h.recurrence === 'weekly') return (h.recurrenceDays || []).includes(date.getDay());
    if (h.recurrence === 'monthly') return (h.recurrenceDays || []).includes(date.getDate());
    return false;
  });
}

export function completionRateOn(dateKey, habits, completionsForDate) {
  const scheduled = habitsScheduledOn(dateKey, habits);
  if (scheduled.length === 0) return { scheduled: 0, completed: 0, rate: null };
  const scheduledIds = new Set(scheduled.map((h) => h.id));
  const completed = new Set(
    completionsForDate.filter((c) => scheduledIds.has(c.habitId)).map((c) => c.habitId)
  ).size;
  return { scheduled: scheduled.length, completed, rate: completed / scheduled.length };
}
