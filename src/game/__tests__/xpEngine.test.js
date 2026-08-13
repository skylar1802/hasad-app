import { describe, it, expect } from 'vitest';
import { levelFromXp, xpForLevel, levelProgress } from '../xpEngine';

describe('xpEngine', () => {
  it('level thresholds follow 50·L·(L−1)', () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(300);
    expect(xpForLevel(5)).toBe(1000);
    expect(xpForLevel(10)).toBe(4500);
  });

  it('levelFromXp boundaries', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(299)).toBe(2);
    expect(levelFromXp(300)).toBe(3);
    expect(levelFromXp(4500)).toBe(10);
  });

  it('levelFromXp and xpForLevel are consistent', () => {
    for (let level = 1; level <= 30; level++) {
      expect(levelFromXp(xpForLevel(level))).toBe(level);
      expect(levelFromXp(xpForLevel(level) - 1)).toBe(Math.max(1, level - 1));
    }
  });

  it('levelProgress tracks position within the current level', () => {
    const p = levelProgress(150);
    expect(p.level).toBe(2);
    expect(p.current).toBe(50);
    expect(p.needed).toBe(200);
    expect(p.ratio).toBeCloseTo(0.25);
  });
});
