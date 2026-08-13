import { describe, it, expect } from 'vitest';
import { rollLoot, rollRarity, RARITY_MULT } from '../lootEngine';

const seq = (values) => {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)];
};

describe('lootEngine', () => {
  it('normal victories can drop nothing', () => {
    expect(rollLoot(1, false, seq([0.9]))).toBeNull();
  });

  it('boss victories always drop', () => {
    const loot = rollLoot(5, true, seq([0.99, 0.1, 0.5]));
    expect(loot).not.toBeNull();
  });

  it('rarity thresholds for normal enemies', () => {
    expect(rollRarity(false, seq([0.5]))).toBe('common');
    expect(rollRarity(false, seq([0.75]))).toBe('rare');
    expect(rollRarity(false, seq([0.95]))).toBe('epic');
    expect(rollRarity(false, seq([0.995]))).toBe('legendary');
  });

  it('boss rarity is shifted upward', () => {
    expect(rollRarity(true, seq([0.5]))).toBe('rare');
    expect(rollRarity(true, seq([0.8]))).toBe('epic');
    expect(rollRarity(true, seq([0.97]))).toBe('legendary');
  });

  it('item stats scale with stage and rarity', () => {
    // Boss drops skip the drop-chance roll entirely: rng #1 picks the slot
    // (0 → weapon), rng #2 the rarity (0.5 on boss weights → rare)
    const early = rollLoot(5, true, seq([0, 0.5]));
    const late = rollLoot(40, true, seq([0, 0.5]));
    expect(early.slot).toBe('weapon');
    expect(early.rarity).toBe('rare');
    expect(late.atk).toBeGreaterThan(early.atk);
    expect(early.atk).toBe(Math.round(3 * RARITY_MULT.rare * (1 + 0.05 * 5)));
  });

  it('drops start unequipped', () => {
    const loot = rollLoot(5, true, seq([0, 0.5]));
    expect(loot.equippedSlot).toBe('');
  });
});
