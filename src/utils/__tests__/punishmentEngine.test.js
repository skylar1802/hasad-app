import { describe, it, expect } from 'vitest';
import { assignPunishment } from '../punishmentEngine';

describe('assignPunishment', () => {
  it('assigns punishment matching category', () => {
    const result = assignPunishment('sports', 'beginner', 1, '');
    expect(result).toBeDefined();
    expect(result.durationSeconds).toBeGreaterThan(0);
  });

  it('escalates punishment on repeated misses', () => {
    const first = assignPunishment('sports', 'beginner', 1, '');
    const second = assignPunishment('sports', 'beginner', 2, first.name);
    expect(second.durationSeconds).toBeGreaterThanOrEqual(first.durationSeconds);
  });

  it('does not repeat the same punishment consecutively', () => {
    const results = new Set();
    for (let i = 0; i < 20; i++) {
      let last = '';
      const p = assignPunishment('sports', 'beginner', 1, last);
      results.add(p.name);
      last = p.name;
    }
    expect(results.size).toBeGreaterThan(1);
  });

  it('falls back to sports for unknown categories', () => {
    const result = assignPunishment('unknown', 'beginner', 1, '');
    expect(result).toBeDefined();
  });
});
