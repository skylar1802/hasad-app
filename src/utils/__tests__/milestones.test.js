import { describe, it, expect } from 'vitest';
import { getNextMilestone, MILESTONES } from '../milestones';

describe('milestones', () => {
  it('returns spark (7 days) for day 3', () => {
    const m = getNextMilestone(3);
    expect(m.days).toBe(7);
    expect(m.key).toBe('spark');
    expect(m.remaining).toBe(4);
  });

  it('returns launch (21 days) for day 8', () => {
    const m = getNextMilestone(8);
    expect(m.days).toBe(21);
    expect(m.remaining).toBe(13);
  });

  it('returns habit (66 days) for day 50', () => {
    const m = getNextMilestone(50);
    expect(m.days).toBe(66);
    expect(m.remaining).toBe(16);
  });

  it('returns null when all milestones achieved', () => {
    const m = getNextMilestone(70);
    expect(m).toBeNull();
  });

  it('has 4 milestones', () => {
    expect(MILESTONES.length).toBe(4);
  });
});
