// Pure PR detection. Compares a finished workout's sets against existing
// records and returns the new PR rows to persist (max one per exercise+type).
// Weighted exercises → maxWeight (kg); bodyweight → maxReps; timed → maxDuration.
export function detectPRs(sets, exercisesById, existingPRs) {
  const bestByKey = new Map();
  for (const pr of existingPRs) {
    bestByKey.set(`${pr.exerciseId}:${pr.type}`, pr.value);
  }

  const candidates = new Map();

  for (const set of sets) {
    const exercise = exercisesById[set.exerciseId];
    if (!exercise) continue;

    let type;
    let value;
    if (exercise.kind === 'weighted') {
      type = 'maxWeight';
      value = set.weightKg;
    } else if (exercise.isTime) {
      type = 'maxDuration';
      value = set.durationSeconds;
    } else {
      type = 'maxReps';
      value = set.reps;
    }
    if (value == null || value <= 0) continue;

    const key = `${set.exerciseId}:${type}`;
    const currentBest = bestByKey.get(key) ?? 0;
    const candidate = candidates.get(key);
    if (value > currentBest && (!candidate || value > candidate.value)) {
      candidates.set(key, { exerciseId: set.exerciseId, type, value });
    }
  }

  return [...candidates.values()];
}
