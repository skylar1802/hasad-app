export function calculateTimeAlert(tasks, completedIds) {
  const remaining = tasks.filter((t) => !completedIds.has(t.id));
  if (remaining.length === 0) return null;

  const neededMinutes = remaining.reduce((sum, t) => sum + t.estimatedMinutes, 0);

  const now = new Date();
  const latestDeadline = remaining.reduce((latest, t) => {
    const [h, m] = t.deadline.split(':').map(Number);
    const dl = new Date();
    dl.setHours(h, m, 0, 0);
    return dl > latest ? dl : latest;
  }, now);

  const availableMinutes = Math.max(0, (latestDeadline - now) / 60000);

  return {
    needed: Math.round(neededMinutes / 60 * 10) / 10,
    available: Math.round(availableMinutes / 60 * 10) / 10,
    overloaded: neededMinutes > availableMinutes,
  };
}
