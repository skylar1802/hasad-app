// Seed exercise library. `nameKey` maps to i18n `exercises.*`; custom
// user-added exercises store a raw `name` instead.
// kind: 'bodyweight' | 'weighted' — weighted logs weightKg per set.
// isTime: timed holds (plank, wall sit...) log durationSeconds instead of reps.
export const EXERCISE_LIBRARY = [
  // Bodyweight (from the original sports list)
  { nameKey: 'squats', kind: 'bodyweight', muscleGroup: 'legs', secondsPer: 3 },
  { nameKey: 'pushups', kind: 'bodyweight', muscleGroup: 'chest', secondsPer: 3 },
  { nameKey: 'plank', kind: 'bodyweight', muscleGroup: 'core', isTime: true, secondsPer: 1 },
  { nameKey: 'lunges', kind: 'bodyweight', muscleGroup: 'legs', secondsPer: 4 },
  { nameKey: 'jumpingJacks', kind: 'bodyweight', muscleGroup: 'cardio', secondsPer: 2 },
  { nameKey: 'burpees', kind: 'bodyweight', muscleGroup: 'cardio', secondsPer: 5 },
  { nameKey: 'mountainClimbers', kind: 'bodyweight', muscleGroup: 'core', secondsPer: 2 },
  { nameKey: 'highKnees', kind: 'bodyweight', muscleGroup: 'cardio', secondsPer: 1.5 },
  { nameKey: 'wallSit', kind: 'bodyweight', muscleGroup: 'legs', isTime: true, secondsPer: 1 },
  { nameKey: 'situps', kind: 'bodyweight', muscleGroup: 'core', secondsPer: 3 },
  { nameKey: 'crunches', kind: 'bodyweight', muscleGroup: 'core', secondsPer: 2.5 },
  { nameKey: 'superman', kind: 'bodyweight', muscleGroup: 'back', secondsPer: 3 },
  { nameKey: 'jogInPlace', kind: 'bodyweight', muscleGroup: 'cardio', isTime: true, secondsPer: 1 },
  { nameKey: 'jumpRope', kind: 'bodyweight', muscleGroup: 'cardio', isTime: true, secondsPer: 1 },
  { nameKey: 'stretching', kind: 'bodyweight', muscleGroup: 'core', isTime: true, secondsPer: 1 },
  { nameKey: 'pullups', kind: 'bodyweight', muscleGroup: 'back', secondsPer: 5 },
  // Gym lifts
  { nameKey: 'benchPress', kind: 'weighted', muscleGroup: 'chest' },
  { nameKey: 'inclineBench', kind: 'weighted', muscleGroup: 'chest' },
  { nameKey: 'barbellSquat', kind: 'weighted', muscleGroup: 'legs' },
  { nameKey: 'frontSquat', kind: 'weighted', muscleGroup: 'legs' },
  { nameKey: 'deadlift', kind: 'weighted', muscleGroup: 'back' },
  { nameKey: 'romanianDeadlift', kind: 'weighted', muscleGroup: 'legs' },
  { nameKey: 'overheadPress', kind: 'weighted', muscleGroup: 'shoulders' },
  { nameKey: 'barbellRow', kind: 'weighted', muscleGroup: 'back' },
  { nameKey: 'latPulldown', kind: 'weighted', muscleGroup: 'back' },
  { nameKey: 'dumbbellCurl', kind: 'weighted', muscleGroup: 'arms' },
  { nameKey: 'tricepsPushdown', kind: 'weighted', muscleGroup: 'arms' },
  { nameKey: 'legPress', kind: 'weighted', muscleGroup: 'legs' },
  { nameKey: 'lateralRaise', kind: 'weighted', muscleGroup: 'shoulders' },
  { nameKey: 'hipThrust', kind: 'weighted', muscleGroup: 'legs' },
];

export const MUSCLE_GROUPS = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio'];
