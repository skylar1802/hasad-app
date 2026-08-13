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

export const BOSS_HP_MULT = 1.6;
export const BOSS_STAT_MULT = 1.3;

export function enemyForStage(stage, pickIndex = 0) {
  const chapter = chapterForStage(stage);
  const isBoss = isBossStage(stage);

  let hp = 50 + 12 * stage;
  let atk = 6 + 1.8 * stage;
  let def = 3 + 0.9 * stage;

  if (isBoss) {
    hp *= BOSS_HP_MULT;
    atk *= BOSS_STAT_MULT;
    def *= BOSS_STAT_MULT;
  }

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
