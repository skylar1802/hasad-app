import { useState, useEffect, useCallback } from 'react';
import { db } from '../db/database';
import { getLocalDateKey } from '../utils/dateUtils';

export const UNLOCK_THRESHOLD = 0.5;
export const MAX_ATTEMPTS_PER_DAY = 2;

// Daily battle gate — computed, never stored. Opens at ≥50% of today's
// scheduled habits OR any workout logged today, so effort in either place
// counts. One win per day; a loss can be retried once.
export function useBattleUnlock(completionRate, todayCount) {
  const [state, setState] = useState({ wonToday: false, attempts: 0, workedOutToday: false });

  const refresh = useCallback(async () => {
    const date = getLocalDateKey();
    const battles = await db.battles.where('date').equals(date).toArray();
    const workouts = await db.workouts.where('date').equals(date).count();
    setState({
      wonToday: battles.some((b) => b.result === 'won'),
      attempts: battles.length,
      workedOutToday: workouts > 0,
    });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const { wonToday, attempts, workedOutToday } = state;
  const unlocked = (todayCount > 0 && completionRate >= UNLOCK_THRESHOLD) || workedOutToday;
  const outOfAttempts = attempts >= MAX_ATTEMPTS_PER_DAY;
  const foughtToday = wonToday || outOfAttempts;
  return {
    unlocked,
    foughtToday,
    wonToday,
    canBattle: unlocked && !foughtToday,
    isRetry: attempts > 0 && !foughtToday,
    workedOutToday,
    refresh,
  };
}
