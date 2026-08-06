import { describe, it, expect, vi } from 'vitest';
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

  // The test above resets `last` inside the loop each iteration, so it never actually
  // feeds the previous result back in — it only checks that 20 independent draws aren't
  // all identical by chance. This test chains the real previous name into the next call
  // (as punishmentStore actually does) and pins Math.random so the assertion is
  // deterministic rather than probabilistic.
  it('genuinely excludes the immediately preceding punishment name across repeated calls', () => {
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0);
    try {
      const first = assignPunishment('sports', 'beginner', 1, '');
      for (let i = 0; i < 5; i++) {
        const next = assignPunishment('sports', 'beginner', 1, first.name);
        expect(next.name).not.toBe(first.name);
      }
    } finally {
      randomSpy.mockRestore();
    }
  });
});
