import { describe, it, expect } from 'vitest';
import {
  getLocalDateKey,
  addDays,
  getYesterdayKey,
  dateFromKey,
  eachDayOfRange,
} from '../dateUtils';

describe('dateUtils', () => {
  it('formats local dates as YYYY-MM-DD', () => {
    expect(getLocalDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(getLocalDateKey(new Date(2026, 11, 31))).toBe('2026-12-31');
  });

  it('uses the local calendar day, not UTC', () => {
    // 23:30 local on Jan 1 must stay Jan 1 regardless of timezone
    const lateNight = new Date(2026, 0, 1, 23, 30);
    expect(getLocalDateKey(lateNight)).toBe('2026-01-01');
  });

  it('addDays crosses month and year boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('getYesterdayKey returns the previous local day', () => {
    expect(getYesterdayKey(new Date(2026, 0, 1))).toBe('2025-12-31');
  });

  it('dateFromKey round-trips', () => {
    expect(getLocalDateKey(dateFromKey('2026-08-13'))).toBe('2026-08-13');
  });

  it('eachDayOfRange is inclusive', () => {
    expect(eachDayOfRange('2026-02-27', '2026-03-02')).toEqual([
      '2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02',
    ]);
  });
});
