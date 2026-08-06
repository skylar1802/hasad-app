export const MILESTONES = [
  { days: 7, key: 'spark', badge: 'bronze' },
  { days: 21, key: 'launch', badge: 'silver' },
  { days: 45, key: 'steady', badge: 'gold' },
  { days: 66, key: 'habit', badge: 'diamond' },
];

export function getNextMilestone(currentDays) {
  for (const m of MILESTONES) {
    if (currentDays < m.days) {
      return { ...m, remaining: m.days - currentDays };
    }
  }
  return null;
}

export function getCurrentBadge(currentDays) {
  let badge = null;
  for (const m of MILESTONES) {
    if (currentDays >= m.days) badge = m;
    else break;
  }
  return badge;
}
