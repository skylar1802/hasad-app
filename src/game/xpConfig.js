// The XP economy. All awards flow through playerStore.awardXp — nothing else
// writes xpEvents or player.xp.
export const XP = {
  habit: { flexible: 10, important: 15, urgent: 20 },
  milestone: { 7: 50, 21: 150, 45: 300, 66: 500 },
  workoutBase: 40,
  workoutPerSet: 2,
  workoutCap: 80,
  personalRecord: 25,
  waterGoal: 15,
  meal: 5,
  mealMaxPerDay: 4,
  battleWin: 30,
  bossWin: 75,
};

export function workoutXp(setCount) {
  return Math.min(XP.workoutBase + XP.workoutPerSet * setCount, XP.workoutCap);
}
