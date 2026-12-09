// Hero stats derive from level + equipped items. Consistency only ever helps:
// a strong yesterday ("inspired") or a workout logged today ("pumped") give
// battle buffs. Nothing weakens the hero — a missed day costs no power.
export const INSPIRED_ATK_MULT = 1.1;
export const PUMPED_ATK_MULT = 1.15;
export const PUMPED_HP_MULT = 1.1;

export function heroStats(level, equippedItems = [], { inspired = false, pumped = false } = {}) {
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

  if (inspired) attack *= INSPIRED_ATK_MULT;
  if (pumped) {
    attack *= PUMPED_ATK_MULT;
    maxHp *= PUMPED_HP_MULT;
  }

  return { maxHp: Math.round(maxHp), attack: Math.round(attack), defense };
}
