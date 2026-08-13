// Loot rolls. Boss victories always drop; normal victories 65%.
export const DROP_CHANCE = 0.65;

export const RARITIES = ['common', 'rare', 'epic', 'legendary'];
export const RARITY_MULT = { common: 1, rare: 1.5, epic: 2.25, legendary: 3.5 };

// Cumulative rarity thresholds
const NORMAL_WEIGHTS = [0.6, 0.9, 0.99, 1];
const BOSS_WEIGHTS = [0.3, 0.7, 0.95, 1];

export const SLOTS = ['weapon', 'armor', 'helmet', 'amulet'];
const SLOT_BASE = {
  weapon: { atk: 3, def: 0, hp: 0 },
  armor: { atk: 0, def: 3, hp: 0 },
  helmet: { atk: 0, def: 0, hp: 12 },
  amulet: { atk: 1, def: 1, hp: 5 },
};

export function rollRarity(isBoss, rng = Math.random) {
  const weights = isBoss ? BOSS_WEIGHTS : NORMAL_WEIGHTS;
  const roll = rng();
  for (let i = 0; i < weights.length; i++) {
    if (roll < weights[i]) return RARITIES[i];
  }
  return 'common';
}

export function rollLoot(stage, isBoss, rng = Math.random) {
  if (!isBoss && rng() >= DROP_CHANCE) return null;

  const slot = SLOTS[Math.floor(rng() * SLOTS.length)];
  const rarity = rollRarity(isBoss, rng);
  const scale = RARITY_MULT[rarity] * (1 + 0.05 * stage);
  const base = SLOT_BASE[slot];

  return {
    slot,
    rarity,
    atk: Math.round(base.atk * scale),
    def: Math.round(base.def * scale),
    hp: Math.round(base.hp * scale),
    stageDropped: stage,
    equippedSlot: '',
    obtainedAt: new Date().toISOString(),
  };
}
