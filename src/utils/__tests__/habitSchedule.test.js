import { describe, it, expect } from 'vitest';
import { habitsScheduledOn, completionRateOn } from '../habitSchedule';

// 2026-08-13 is a Thursday (day 4)
const DATE = '2026-08-13';
const old = '2026-01-01T00:00:00.000Z';

describe('habitsScheduledOn', () => {
  it('includes daily habits', () => {
    const habits = [{ id: 1, recurrence: 'daily', createdAt: old }];
    expect(habitsScheduledOn(DATE, habits)).toHaveLength(1);
  });

  it('matches weekly habits by weekday', () => {
    const habits = [
      { id: 1, recurrence: 'weekly', recurrenceDays: [4], createdAt: old },
      { id: 2, recurrence: 'weekly', recurrenceDays: [0, 6], createdAt: old },
    ];
    expect(habitsScheduledOn(DATE, habits).map((h) => h.id)).toEqual([1]);
  });

  it('matches monthly habits by day of month', () => {
    const habits = [
      { id: 1, recurrence: 'monthly', recurrenceDays: [13], createdAt: old },
      { id: 2, recurrence: 'monthly', recurrenceDays: [1], createdAt: old },
    ];
    expect(habitsScheduledOn(DATE, habits).map((h) => h.id)).toEqual([1]);
  });

  it('excludes habits created after the date', () => {
    const habits = [{ id: 1, recurrence: 'daily', createdAt: '2026-09-01T00:00:00.000Z' }];
    expect(habitsScheduledOn(DATE, habits)).toHaveLength(0);
  });
});

describe('completionRateOn', () => {
  const habits = [
    { id: 1, recurrence: 'daily', createdAt: old },
    { id: 2, recurrence: 'daily', createdAt: old },
  ];

  it('computes the rate over scheduled habits', () => {
    const result = completionRateOn(DATE, habits, [{ habitId: 1, date: DATE }]);
    expect(result).toEqual({ scheduled: 2, completed: 1, rate: 0.5 });
  });

  it('returns null rate when nothing is scheduled', () => {
    expect(completionRateOn(DATE, [], [])).toEqual({ scheduled: 0, completed: 0, rate: null });
  });

  it('ignores completions of unscheduled habits and duplicates', () => {
    const result = completionRateOn(DATE, habits, [
      { habitId: 1, date: DATE },
      { habitId: 1, date: DATE },
      { habitId: 99, date: DATE },
    ]);
    expect(result.completed).toBe(1);
  });
});
