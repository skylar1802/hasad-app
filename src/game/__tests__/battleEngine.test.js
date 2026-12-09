import { describe, it, expect } from 'vitest';
import { createBattle, applyAction, SKILL_COOLDOWN } from '../battleEngine';
import { heroStats, INSPIRED_ATK_MULT, PUMPED_ATK_MULT, PUMPED_HP_MULT } from '../heroStats';
import { enemyForStage } from '../enemyFactory';

const midRng = () => 0.5; // no crit, mid variance, enemy always attacks (0.5 < 0.7)

function freshBattle({ stage = 1, level = 1 } = {}) {
  const hero = heroStats(level, []);
  const enemy = enemyForStage(stage, 0, level);
  return createBattle({ hero, enemy });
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

  it('consistency buffs only ever raise hero stats', () => {
    const normal = heroStats(5, []);
    const inspired = heroStats(5, [], { inspired: true });
    const pumped = heroStats(5, [], { pumped: true });
    expect(inspired.attack).toBe(Math.round(normal.attack * INSPIRED_ATK_MULT));
    expect(inspired.maxHp).toBe(normal.maxHp);
    expect(pumped.attack).toBe(Math.round(normal.attack * PUMPED_ATK_MULT));
    expect(pumped.maxHp).toBe(Math.round(normal.maxHp * PUMPED_HP_MULT));
    expect(pumped.defense).toBe(normal.defense);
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
  it('scales enemies with hero level, not with stage', () => {
    expect(enemyForStage(11, 0, 3).maxHp).toBe(enemyForStage(1, 0, 3).maxHp);
    expect(enemyForStage(1, 0, 10).maxHp).toBeGreaterThan(enemyForStage(1, 0, 3).maxHp);
    expect(enemyForStage(1, 0, 10).attack).toBeGreaterThan(enemyForStage(1, 0, 3).attack);
  });

  it('a skilled bare hero beats bosses most of the time at any level', () => {
    let seed = 1;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const level of [1, 5, 15]) {
      let wins = 0;
      for (let i = 0; i < 200; i++) {
        let s = createBattle({ hero: heroStats(level, []), enemy: enemyForStage(5, 0, level) });
        while (s.status === 'active') {
          const a = s.hero.skillCooldown === 0 ? 'skill' : s.enemy.telegraphing ? 'defend' : 'attack';
          s = applyAction(s, a, rng);
        }
        if (s.status === 'won') wins++;
      }
      expect(wins / 200).toBeGreaterThan(0.85);
    }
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
