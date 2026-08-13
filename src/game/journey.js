// 5 chapters × 10 stages, then endless "new season" mode.
// Story: recover the Golden Harvest Seed from the Season-Eater.
export const STAGES_PER_CHAPTER = 10;
export const BOSS_EVERY = 5;
export const FINAL_STAGE = 50;

export const CHAPTERS = [
  { id: 1, key: 'c1', stages: [1, 10] },
  { id: 2, key: 'c2', stages: [11, 20] },
  { id: 3, key: 'c3', stages: [21, 30] },
  { id: 4, key: 'c4', stages: [31, 40] },
  { id: 5, key: 'c5', stages: [41, 50] },
];

export function chapterForStage(stage) {
  if (stage > FINAL_STAGE) return { id: 6, key: 'endless', stages: [FINAL_STAGE + 1, Infinity] };
  return CHAPTERS.find((c) => stage >= c.stages[0] && stage <= c.stages[1]);
}

export function isBossStage(stage) {
  return stage % BOSS_EVERY === 0;
}

export function isChapterBoss(stage) {
  return stage % STAGES_PER_CHAPTER === 0;
}

export function isFinalBoss(stage) {
  return stage === FINAL_STAGE;
}
