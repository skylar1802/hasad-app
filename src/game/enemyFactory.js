import { chapterForStage, isBossStage, isFinalBoss } from './journey';

// Enemy name keys per chapter (i18n: game.enemies.*), bosses per chapter
// (game.bosses.*). Pure data — components translate.
const CHAPTER_ENEMIES = {
  c1: ['sandScorpion', 'duneWraith', 'thornJackal'],
  c2: ['venomToad', 'corruptedPalm', 'mireSerpent'],
  c3: ['stoneGolem', 'echoHarpy', 'cliffProwler'],
  c4: ['shadowKnight', 'hollowArcher', 'cursedSentinel'],
  c5: ['eliteShade', 'voidReaper', 'seasonSpawn'],
  endless: ['eliteShade', 'voidReaper', 'seasonSpawn'],
};

const CHAPTER_BOSSES = {
  c1: 'duneGuardian',
  c2: 'oasisViper',
  c3: 'rockColossus',
  c4: 'shadowLord',
  c5: 'seasonEater',
  endless: 'seasonEater',
};

// Enemies are a fixed fraction of a bare hero of the same level, so the
// difficulty stays the same at level 1 and level 30. The stage number only
// decides the story (chapter, names, bosses). Before, enemies grew one stage
// per won day while the hero levelled far slower, so battles became
// unwinnable within a week even for a perfectly consistent player.
export const NORMAL_RATIO = { hp: 0.9, atk: 1.15, def: 0.8 };
export const BOSS_RATIO = { hp: 1.0, atk: 1.2, def: 0.9 };

export function enemyForStage(stage, pickIndex = 0, heroLevel = 1) {
  const chapter = chapterForStage(stage);
  const isBoss = isBossStage(stage);
  const L = Math.max(1, heroLevel);
  const r = isBoss ? BOSS_RATIO : NORMAL_RATIO;

  const hp = (90 + 10 * L) * r.hp;
  const atk = (8 + 2 * L) * r.atk;
  const def = (4 + L) * r.def;

  const pool = CHAPTER_ENEMIES[chapter.key];
  const nameKey = isBoss
    ? CHAPTER_BOSSES[chapter.key]
    : pool[pickIndex % pool.length];

  return {
    stage,
    isBoss,
    isFinal: isFinalBoss(stage),
    nameKey,
    chapterKey: chapter.key,
    maxHp: Math.round(hp),
    hp: Math.round(hp),
    attack: Math.round(atk),
    defense: Math.round(def),
  };
}
