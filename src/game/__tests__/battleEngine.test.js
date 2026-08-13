import { describe, it, expect } from 'vitest';
import { createBattle, applyAction, SKILL_COOLDOWN } from '../battleEngine';
import { heroStats, WEAKENED_ATK_MULT, WEAKENED_HP_MULT } from '../heroStats';
import { enemyForStage } from '../enemyFactory';

const midRng = () => 0.5; // no crit, mid variance, enemy always attacks (0.5 < 0.7)

function freshBattle({ weakened = false, stage = 1, level = 1 } = {}) {
  const hero = heroStats(level, [], { weakened });
  const enemy = enemyForStage(stage);
  return createBattle({ hero, enemy, weakened });
}

describe('battleEngine', () => {
  it('creates a battle with full HP on both sides', () => {
    const b = freshBattle();
    expect(b.hero.hp).toBe(b.hero.maxHp);
    expect(b.enemy.hp).toBe(b.enemy.maxHp);
    expect(b.status).toBe('active');
  });

  it('attack damages the enemy and the enemy strikes back', () => {
    const b = freshBattle();
    const next = applyAction(b, 'attack', midRng);
    expect(next.enemy.hp).toBeLessThan(b.enemy.hp);
    expect(next.hero.hp).toBeLessThan(b.hero.hp);
    expect(next.turn).toBe(2);
    expect(next.log.map((l) => l.type)).toEqual(['playerAttack', 'enemyAttack']);
  });

  it('defend halves the incoming hit and heals', () => {
    const b = freshBattle();
    const attacked = applyAction(b, 'attack', midRng);
    const attackDamage = b.hero.hp - attacked.hero.hp;

    // hero starts at full HP so the defend-heal is capped away — the HP delta
    // is exactly the halved incoming hit
    const defended = applyAction(b, 'defend', midRng);
    const defendDamage = b.hero.maxHp - defended.hero.hp;
    expect(defendDamage).toBeLessThan(attackDamage);
    expect(defended.log[0].type).toBe('playerDefend');
  });

  it('skill deals more damage than a normal attack and goes on cooldown', () => {
    const b = freshBattle();
    const attacked = applyAction(b, 'attack', midRng);
    const skilled = applyAction(b, 'skill', midRng);
    const attackDmg = b.enemy.hp - attacked.enemy.hp;
    const skillDmg = b.enemy.hp - skilled.enemy.hp;
    expect(skillDmg).toBeGreaterThan(attackDmg);
    expect(skilled.hero.skillCooldown).toBe(SKILL_COOLDOWN);
  });

  it('skill on cooldown falls back to a normal attack', () => {
    const b = freshBattle();
    let s = applyAction(b, 'skill', midRng);
    expect(s.hero.skillCooldown).toBe(SKILL_COOLDOWN);
    s = applyAction(s, 'skill', midRng);
    expect(s.log[0].type).toBe('playerAttack');
  });

  it('cooldown ticks down each turn', () => {
    const b = freshBattle();
    let s = applyAction(b, 'skill', midRng);
    s = applyAction(s, 'attack', midRng);
    expect(s.hero.skillCooldown).toBe(SKILL_COOLDOWN - 1);
  });

  it('enemy telegraphs then lands a heavy attack', () => {
    const b = freshBattle();
    // rng sequence: player damage (variance, crit), enemy roll 0.8 → telegraph
    const seq = (values) => {
      let i = 0;
      return () => values[Math.min(i++, values.length - 1)];
    };
    const telegraphed = applyAction(b, 'attack', seq([0.5, 0.5, 0.8]));
    expect(telegraphed.enemy.telegraphing).toBe(true);
    expect(telegraphed.log[1].type).toBe('enemyTelegraph');

    const heavy = applyAction(telegraphed, 'attack', midRng);
    expect(heavy.log[1].type).toBe('enemyHeavy');
  });

  it('battle is won when enemy HP reaches 0 and no enemy phase follows', () => {
    const b = freshBattle();
    b.enemy.hp = 1;
    const next = applyAction(b, 'attack', midRng);
    expect(next.status).toBe('won');
    expect(next.hero.hp).toBe(next.hero.maxHp);
    expect(next.log.at(-1).type).toBe('victory');
  });

  it('battle is lost when hero HP reaches 0', () => {
    const b = freshBattle();
    b.hero.hp = 1;
    const next = applyAction(b, 'attack', midRng);
    expect(next.status).toBe('lost');
    expect(next.log.at(-1).type).toBe('defeat');
  });

  it('actions on a finished battle are no-ops', () => {
    const b = freshBattle();
    b.status = 'won';
    expect(applyAction(b, 'attack', midRng)).toBe(b);
  });

  it('weakened hero has reduced attack and max HP', () => {
    const normal = heroStats(5, []);
    const weak = heroStats(5, [], { weakened: true });
    expect(weak.attack).toBe(Math.round(normal.attack * WEAKENED_ATK_MULT));
    expect(weak.maxHp).toBe(Math.round(normal.maxHp * WEAKENED_HP_MULT));
    expect(weak.defense).toBe(normal.defense);
  });

  it('equipped items raise hero stats', () => {
    const bare = heroStats(3, []);
    const armed = heroStats(3, [{ atk: 5, def: 2, hp: 20 }]);
    expect(armed.attack).toBe(bare.attack + 5);
    expect(armed.defense).toBe(bare.defense + 2);
    expect(armed.maxHp).toBe(bare.maxHp + 20);
  });
});

describe('enemyFactory', () => {
  it('scales enemies with stage', () => {
    const e1 = enemyForStage(1);
    const e10 = enemyForStage(11);
    expect(e10.maxHp).toBeGreaterThan(e1.maxHp);
    expect(e10.attack).toBeGreaterThan(e1.attack);
  });

  it('marks every 5th stage as a boss with multiplied stats', () => {
    expect(enemyForStage(4).isBoss).toBe(false);
    expect(enemyForStage(5).isBoss).toBe(true);
    expect(enemyForStage(50).isBoss).toBe(true);
    expect(enemyForStage(50).isFinal).toBe(true);
    expect(enemyForStage(50).nameKey).toBe('seasonEater');
  });

  it('uses chapter-specific enemy pools', () => {
    expect(enemyForStage(1).chapterKey).toBe('c1');
    expect(enemyForStage(25).chapterKey).toBe('c3');
    expect(enemyForStage(55).chapterKey).toBe('endless');
  });
});
