import { PUNISHMENT_DATA } from './punishmentData';

export function assignPunishment(categoryKey, difficulty, missCount, lastPunishmentName) {
  const pool = PUNISHMENT_DATA[categoryKey] || PUNISHMENT_DATA.sports;

  const filtered = pool.filter((p) => p.name !== lastPunishmentName);
  const candidates = filtered.length > 0 ? filtered : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];

  const escalation = Math.min(missCount, 3);
  const baseValue = chosen.base[difficulty] || chosen.base.beginner;
  const escalatedValue = Math.round(baseValue * (1 + (escalation - 1) * 0.5));

  let durationSeconds;
  if (chosen.isTime) {
    durationSeconds = escalatedValue;
  } else if (chosen.count) {
    durationSeconds = escalatedValue;
  } else {
    durationSeconds = Math.round(escalatedValue * chosen.secondsPer);
  }

  return {
    type: chosen.type,
    name: chosen.name,
    nameEn: chosen.nameEn,
    description: chosen.name,
    count: chosen.count ? escalatedValue : null,
    isTime: chosen.isTime || false,
    durationSeconds,
  };
}
