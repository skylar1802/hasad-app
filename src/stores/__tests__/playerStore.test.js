import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../db/database';
import { usePlayerStore } from '../playerStore';
import { getLocalDateKey } from '../../utils/dateUtils';

describe('playerStore', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await db.player.add({ xp: 0, level: 1, stage: 1, heroName: '' });
    usePlayerStore.setState({ player: null, items: [] });
  });

  describe('awardXp', () => {
    it('adds a ledger row and updates cached xp/level', async () => {
      const result = await usePlayerStore.getState().awardXp({ source: 'habit', amount: 15, refId: 1 });
      expect(result).toEqual({ amount: 15, leveledUp: false, newLevel: 1 });

      const events = await db.xpEvents.toArray();
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({ source: 'habit', amount: 15, refId: 1, date: getLocalDateKey() });

      const player = await db.player.toCollection().first();
      expect(player.xp).toBe(15);
    });

    it('reports a level-up when crossing 100 XP', async () => {
      await usePlayerStore.getState().awardXp({ source: 'habit', amount: 90 });
      const result = await usePlayerStore.getState().awardXp({ source: 'habit', amount: 20 });
      expect(result.leveledUp).toBe(true);
      expect(result.newLevel).toBe(2);
    });

    it('dedupes by source+refId+date when requested', async () => {
      await usePlayerStore.getState().awardXp({ source: 'habit', amount: 15, refId: 7, dedupe: true });
      const second = await usePlayerStore.getState().awardXp({ source: 'habit', amount: 15, refId: 7, dedupe: true });
      expect(second.amount).toBe(0);

      const player = await db.player.toCollection().first();
      expect(player.xp).toBe(15);
    });

    it('recomputeXp repairs the cache from the ledger', async () => {
      await usePlayerStore.getState().awardXp({ source: 'habit', amount: 50 });
      await db.player.toCollection().modify({ xp: 9999, level: 10 });
      await usePlayerStore.getState().recomputeXp();
      const player = await db.player.toCollection().first();
      expect(player.xp).toBe(50);
      expect(player.level).toBe(1);
    });
  });

  describe('equipment', () => {
    it('equipping an item unequips the previous one in the same slot', async () => {
      const a = await db.items.add({ slot: 'weapon', rarity: 'common', atk: 3, def: 0, hp: 0, equippedSlot: 'weapon' });
      const b = await db.items.add({ slot: 'weapon', rarity: 'rare', atk: 5, def: 0, hp: 0, equippedSlot: '' });
      const c = await db.items.add({ slot: 'armor', rarity: 'common', atk: 0, def: 3, hp: 0, equippedSlot: 'armor' });

      await usePlayerStore.getState().equipItem(b);

      expect((await db.items.get(a)).equippedSlot).toBe('');
      expect((await db.items.get(b)).equippedSlot).toBe('weapon');
      expect((await db.items.get(c)).equippedSlot).toBe('armor');
    });
  });

  describe('battle lifecycle', () => {
    it('startBattle returns a battle and is blocked after a battle today', async () => {
      const battle = await usePlayerStore.getState().startBattle();
      expect(battle.status).toBe('active');
      expect(battle.enemy.stage).toBe(1);

      await db.battles.add({ date: getLocalDateKey(), stage: 1, isBoss: false, result: 'won' });
      expect(await usePlayerStore.getState().startBattle()).toBeNull();
    });

    it('starts inspired (never weakened) when yesterday was at least 80%', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = getLocalDateKey(yesterday);
      await db.habits.bulkAdd([
        { id: 1, name: 'a', recurrence: 'daily', recurrenceDays: [], priority: 'urgent', createdAt: '2026-01-01T00:00:00.000Z' },
        { id: 2, name: 'b', recurrence: 'daily', recurrenceDays: [], priority: 'urgent', createdAt: '2026-01-01T00:00:00.000Z' },
      ]);
      await db.habitCompletions.add({ habitId: 1, date: yKey, completedAt: new Date().toISOString() });
      expect((await usePlayerStore.getState().startBattle()).inspired).toBe(false);

      await db.habitCompletions.add({ habitId: 2, date: yKey, completedAt: new Date().toISOString() });
      const battle = await usePlayerStore.getState().startBattle();
      expect(battle.inspired).toBe(true);
      expect(battle.weakened).toBeUndefined();
    });

    it('starts pumped when a workout was logged today', async () => {
      await db.workouts.add({ date: getLocalDateKey(), startedAt: new Date().toISOString(), note: '', xpAwarded: 0 });
      const battle = await usePlayerStore.getState().startBattle();
      expect(battle.pumped).toBe(true);
      expect(battle.hero.attack).toBeGreaterThan(10);
    });

    it('resolveBattle on a win records the battle, awards XP, and advances the stage', async () => {
      const battle = await usePlayerStore.getState().startBattle();
      battle.status = 'won';

      const result = await usePlayerStore.getState().resolveBattle(battle, () => 0.5);
      expect(result.won).toBe(true);
      expect(result.xpResult.amount).toBe(30);

      const player = await db.player.toCollection().first();
      expect(player.stage).toBe(2);
      expect(await db.battles.count()).toBe(1);
    });

    it('resolveBattle on a loss keeps the stage and awards nothing', async () => {
      const battle = await usePlayerStore.getState().startBattle();
      battle.status = 'lost';

      const result = await usePlayerStore.getState().resolveBattle(battle);
      expect(result.won).toBe(false);
      expect(result.xpResult).toBeNull();

      const player = await db.player.toCollection().first();
      expect(player.stage).toBe(1);
      expect((await db.battles.toArray())[0].result).toBe('lost');
    });

    it('allows one retry after a loss, then blocks', async () => {
      const first = await usePlayerStore.getState().startBattle();
      first.status = 'lost';
      const r1 = await usePlayerStore.getState().resolveBattle(first);
      expect(r1.canRetry).toBe(true);

      const second = await usePlayerStore.getState().startBattle();
      expect(second).not.toBeNull();
      second.status = 'lost';
      const r2 = await usePlayerStore.getState().resolveBattle(second);
      expect(r2.canRetry).toBe(false);
      expect(await usePlayerStore.getState().startBattle()).toBeNull();
    });

    it('auto-equips loot that beats the empty slot', async () => {
      const battle = await usePlayerStore.getState().startBattle();
      battle.status = 'won';
      const result = await usePlayerStore.getState().resolveBattle(battle, () => 0.1);
      expect(result.loot.autoEquipped).toBe(true);
      expect((await db.items.get(result.loot.id)).equippedSlot).toBe(result.loot.slot);
    });

    it('second resolve on the same day after a win is rejected', async () => {
      const battle = await usePlayerStore.getState().startBattle();
      battle.status = 'won';
      await usePlayerStore.getState().resolveBattle(battle, () => 0.5);
      const again = await usePlayerStore.getState().resolveBattle(battle, () => 0.5);
      expect(again).toBeNull();
      expect(await db.battles.count()).toBe(1);
    });
  });
});
