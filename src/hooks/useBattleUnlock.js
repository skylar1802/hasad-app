import { useState, useEffect, useCallback } from 'react';
import { db } from '../db/database';
import { getLocalDateKey } from '../utils/dateUtils';

export const UNLOCK_THRESHOLD = 0.8;

// Daily battle gate — computed, never stored: ≥80% of today's scheduled
// habits done, and no battle fought today (battles.date is unique).
export function useBattleUnlock(completionRate, todayCount) {
  const [foughtToday, setFoughtToday] = useState(false);

  const refresh = useCallback(async () => {
    const count = await db.battles.where('date').equals(getLocalDateKey()).count();
    setFoughtToday(count > 0);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const unlocked = todayCount > 0 && completionRate >= UNLOCK_THRESHOLD;
  return { unlocked, foughtToday, canBattle: unlocked && !foughtToday, refresh };
}
