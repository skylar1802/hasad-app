import { create } from 'zustand';
import { db } from '../db/database';
import { getLocalDateKey, getYesterdayKey } from '../utils/dateUtils';
import { levelFromXp } from '../game/xpEngine';
import { XP } from '../game/xpConfig';
import { heroStats } from '../game/heroStats';
import { enemyForStage } from '../game/enemyFactory';
import { createBattle } from '../game/battleEngine';
import { rollLoot } from '../game/lootEngine';
import { completionRateOn } from '../utils/habitSchedule';

async function getPlayerRow() {
  let player = await db.player.toCollection().first();
  if (!player) {
    const id = await db.player.add({ xp: 0, level: 1, stage: 1, heroName: '' });
    player = await db.player.get(id);
  }
  return player;
}

export const usePlayerStore = create((set, get) => ({
  player: null,
  items: [],

  loadPlayer: async () => {
    const player = await getPlayerRow();
    const items = await db.items.toArray();
    set({ player, items });
  },

  setHeroName: async (heroName) => {
    const player = await getPlayerRow();
    await db.player.update(player.id, { heroName });
    set({ player: { ...player, heroName } });
  },

  // THE single XP pathway. Nothing else writes xpEvents or player.xp.
  // `refId` + `source` + today's date form the idempotency key when dedupe
  // is requested (e.g. water goal bouncing above/below the target).
  awardXp: async ({ source, amount, refId = null, dedupe = false }) => {
    const date = getLocalDateKey();
    if (dedupe && refId != null) {
      const existing = await db.xpEvents
        .where('[source+refId+date]')
        .equals([source, refId, date])
        .count();
      if (existing > 0) return { amount: 0, leveledUp: false, newLevel: get().player?.level ?? 1 };
    }

    await db.xpEvents.add({ date, source, amount, refId, createdAt: new Date().toISOString() });

    const player = await getPlayerRow();
    const newXp = player.xp + amount;
    const newLevel = levelFromXp(newXp);
    const leveledUp = newLevel > player.level;
    await db.player.update(player.id, { xp: newXp, level: newLevel });
    set({ player: { ...player, xp: newXp, level: newLevel } });
    return { amount, leveledUp, newLevel };
  },

  // Repair/verification helper: player.xp must always equal the ledger sum.
  recomputeXp: async () => {
    const events = await db.xpEvents.toArray();
    const xp = events.reduce((sum, e) => sum + e.amount, 0);
    const player = await getPlayerRow();
    const level = levelFromXp(xp);
    await db.player.update(player.id, { xp, level });
    set({ player: { ...player, xp, level } });
  },

  equipItem: async (itemId) => {
    const item = await db.items.get(itemId);
    if (!item) return;
    await db.items.where('slot').equals(item.slot).modify((i) => {
      i.equippedSlot = i.id === itemId ? item.slot : '';
    });
    const items = await db.items.toArray();
    set({ items });
  },

  unequipItem: async (itemId) => {
    await db.items.update(itemId, { equippedSlot: '' });
    const items = await db.items.toArray();
    set({ items });
  },

  getEquippedItems: () => get().items.filter((i) => i.equippedSlot),

  // Builds the initial battle state. The "weakened" debuff is computed from
  // yesterday's completion rate (<80% with habits scheduled), never stored.
  startBattle: async () => {
    const date = getLocalDateKey();
    const alreadyFought = await db.battles.where('date').equals(date).count();
    if (alreadyFought > 0) return null;

    const player = await getPlayerRow();
    const items = await db.items.toArray();
    const equipped = items.filter((i) => i.equippedSlot);

    const yesterday = getYesterdayKey();
    const habits = await db.habits.toArray();
    const yesterdayCompletions = await db.habitCompletions
      .where('date').equals(yesterday).toArray();
    const { rate } = completionRateOn(yesterday, habits, yesterdayCompletions);
    const weakened = rate != null && rate < 0.8;

    const hero = heroStats(player.level, equipped, { weakened });
    // Deterministic enemy variety without storing anything: vary by date
    const pickIndex = date.split('-').reduce((sum, part) => sum + Number(part), 0);
    const enemy = enemyForStage(player.stage, pickIndex);

    set({ player, items });
    return createBattle({ hero, enemy, weakened });
  },

  // Persists the battle outcome. Win → loot + XP + stage++. The unique
  // battles.date index guarantees one battle per day even under races.
  resolveBattle: async (battleState, rng = Math.random) => {
    const date = getLocalDateKey();
    const player = await getPlayerRow();
    const won = battleState.status === 'won';
    const isBoss = battleState.enemy.isBoss;

    let lootItemId = null;
    let loot = null;
    if (won) {
      loot = rollLoot(player.stage, isBoss, rng);
      if (loot) lootItemId = await db.items.add(loot);
    }

    try {
      await db.battles.add({
        date,
        stage: player.stage,
        isBoss,
        result: won ? 'won' : 'lost',
        weakened: battleState.weakened,
        turns: battleState.turn,
        xpAwarded: won ? (isBoss ? XP.bossWin : XP.battleWin) : 0,
        lootItemId,
        createdAt: new Date().toISOString(),
      });
    } catch {
      // Duplicate date — battle already recorded today; undo the loot row.
      if (lootItemId) await db.items.delete(lootItemId);
      return null;
    }

    let xpResult = null;
    if (won) {
      xpResult = await get().awardXp({
        source: 'battle',
        amount: isBoss ? XP.bossWin : XP.battleWin,
        refId: player.stage,
        dedupe: true,
      });
      await db.player.update(player.id, { stage: player.stage + 1 });
    }

    await get().loadPlayer();
    return { won, loot: loot && { ...loot, id: lootItemId }, xpResult };
  },
}));
