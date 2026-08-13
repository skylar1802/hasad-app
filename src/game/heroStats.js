// Hero stats derive from level + equipped items. HP is full at battle start;
// a bad previous day (<80%) starts the battle weakened instead of storing
// any persistent damage.
export const WEAKENED_ATK_MULT = 0.8;
export const WEAKENED_HP_MULT = 0.85;

export function heroStats(level, equippedItems = [], { weakened = false } = {}) {
  const bonus = equippedItems.reduce(
    (acc, item) => ({
      hp: acc.hp + (item.hp || 0),
      atk: acc.atk + (item.atk || 0),
      def: acc.def + (item.def || 0),
    }),
    { hp: 0, atk: 0, def: 0 }
  );

  let maxHp = 90 + 10 * level + bonus.hp;
  let attack = 8 + 2 * level + bonus.atk;
  const defense = 4 + 1 * level + bonus.def;

  if (weakened) {
    maxHp = Math.round(maxHp * WEAKENED_HP_MULT);
    attack = Math.round(attack * WEAKENED_ATK_MULT);
  }

  return { maxHp, attack, defense };
}
