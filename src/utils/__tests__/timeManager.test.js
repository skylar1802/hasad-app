import { describe, it, expect } from 'vitest';
import { calculateTimeAlert } from '../timeManager';

describe('calculateTimeAlert', () => {
  it('returns null when no tasks remain', () => {
    const tasks = [{ id: 1, estimatedMinutes: 30, deadline: '10:00' }];
    const result = calculateTimeAlert(tasks, new Set([1]));
    expect(result).toBeNull();
  });

  it('detects overload when remaining tasks exceed time', () => {
    const now = new Date();
    const deadlineHour = now.getHours() + 2;
    const deadline = `${String(deadlineHour).padStart(2, '0')}:00`;
    const tasks = [
      { id: 1, estimatedMinutes: 90, deadline },
      { id: 2, estimatedMinutes: 90, deadline },
    ];
    const result = calculateTimeAlert(tasks, new Set());
    expect(result.overloaded).toBe(true);
  });

  it('returns not overloaded when enough time', () => {
    const now = new Date();
    const deadlineHour = now.getHours() + 5;
    const deadline = `${String(deadlineHour).padStart(2, '0')}:00`;
    const tasks = [
      { id: 1, estimatedMinutes: 30, deadline },
    ];
    const result = calculateTimeAlert(tasks, new Set());
    expect(result.overloaded).toBe(false);
  });
});
