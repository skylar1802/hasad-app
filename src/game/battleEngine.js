// Pure turn-based battle reducer. RNG is injected so every path is testable.
// One player action per call: the player acts, then (if both still stand)
// the enemy acts. Log entries carry i18n-friendly type + numbers.

export const CRIT_CHANCE = 0.08;
export const CRIT_MULT = 1.5;
export const VARIANCE = 0.15;
export const SKILL_MULT = 1.8;
export const SKILL_COOLDOWN = 3;
export const HEAVY_MULT = 1.4;
export const DEFEND_HEAL_RATIO = 0.05;

function damage(atk, def, mult, rng) {
  const variance = 1 - VARIANCE + rng() * (2 * VARIANCE);
  const crit = rng() < CRIT_CHANCE;
  const raw = atk * mult * variance * (crit ? CRIT_MULT : 1) - 0.5 * def;
  return { amount: Math.max(1, Math.round(raw)), crit };
}

export function createBattle({ hero, enemy, inspired = false, pumped = false }) {
  return {
    hero: {
      hp: hero.maxHp,
      maxHp: hero.maxHp,
      attack: hero.attack,
      defense: hero.defense,
      skillCooldown: 0,
      defending: false,
    },
    enemy: { ...enemy, telegraphing: false, defending: false },
    inspired,
    pumped,
    turn: 1,
    status: 'active',
    log: [
      ...(inspired ? [{ type: 'inspired' }] : []),
      ...(pumped ? [{ type: 'pumped' }] : []),
    ],
  };
}

// action: 'attack' | 'defend' | 'skill'
export function applyAction(state, action, rng = Math.random) {
  if (state.status !== 'active') return state;

  const s = structuredClone(state);
  s.log = [];

  // --- player phase ---
  s.hero.defending = false;
  if (s.hero.skillCooldown > 0) s.hero.skillCooldown -= 1;

  if (action === 'attack' || action === 'skill') {
    const useSkill = action === 'skill' && s.hero.skillCooldown === 0;
    const mult = useSkill ? SKILL_MULT : 1;
    if (useSkill) s.hero.skillCooldown = SKILL_COOLDOWN;

    const enemyDefMult = s.enemy.defending ? 2 : 1;
    const hit = damage(s.hero.attack, s.enemy.defense * enemyDefMult, mult, rng);
    const dealt = s.enemy.defending ? Math.max(1, Math.round(hit.amount / 2)) : hit.amount;
    s.enemy.hp = Math.max(0, s.enemy.hp - dealt);
    s.log.push({ type: useSkill ? 'playerSkill' : 'playerAttack', dmg: dealt, crit: hit.crit });
  } else if (action === 'defend') {
    s.hero.defending = true;
    const heal = Math.round(s.hero.maxHp * DEFEND_HEAL_RATIO);
    s.hero.hp = Math.min(s.hero.maxHp, s.hero.hp + heal);
    s.log.push({ type: 'playerDefend', heal });
  }

  if (s.enemy.hp <= 0) {
    s.status = 'won';
    s.log.push({ type: 'victory' });
    return s;
  }

  // --- enemy phase ---
  s.enemy.defending = false;
  if (s.enemy.telegraphing) {
    s.enemy.telegraphing = false;
    const hit = damage(s.enemy.attack, s.hero.defense, HEAVY_MULT, rng);
    const dealt = s.hero.defending ? Math.max(1, Math.round(hit.amount / 2)) : hit.amount;
    s.hero.hp = Math.max(0, s.hero.hp - dealt);
    s.log.push({ type: 'enemyHeavy', dmg: dealt, crit: hit.crit });
  } else {
    const roll = rng();
    if (roll < 0.7) {
      const hit = damage(s.enemy.attack, s.hero.defense, 1, rng);
      const dealt = s.hero.defending ? Math.max(1, Math.round(hit.amount / 2)) : hit.amount;
      s.hero.hp = Math.max(0, s.hero.hp - dealt);
      s.log.push({ type: 'enemyAttack', dmg: dealt, crit: hit.crit });
    } else if (roll < 0.9) {
      s.enemy.telegraphing = true;
      s.log.push({ type: 'enemyTelegraph' });
    } else {
      s.enemy.defending = true;
      s.log.push({ type: 'enemyDefend' });
    }
  }

  if (s.hero.hp <= 0) {
    s.status = 'lost';
    s.log.push({ type: 'defeat' });
    return s;
  }

  s.turn += 1;
  return s;
}
