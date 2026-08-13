// Level curve: total XP required to reach level L is 50·L·(L−1).
// L2 = 100, L3 = 300, L5 = 1000, L10 = 4500, L20 = 19000.
export function levelFromXp(xp) {
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2));
}

export function xpForLevel(level) {
  return 50 * level * (level - 1);
}

// Progress within the current level, for the XP bar: 0..1
export function levelProgress(xp) {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const ceil = xpForLevel(level + 1);
  return {
    level,
    current: xp - floor,
    needed: ceil - floor,
    ratio: (xp - floor) / (ceil - floor),
  };
}
