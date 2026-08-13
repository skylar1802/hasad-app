import { create } from 'zustand';
import { db } from '../db/database';
import { getLocalDateKey } from '../utils/dateUtils';
import { detectPRs } from '../utils/prDetector';
import { XP, workoutXp } from '../game/xpConfig';
import { usePlayerStore } from './playerStore';

export const useWorkoutStore = create((set, get) => ({
  exercises: [],
  workouts: [],
  personalRecords: [],
  // In-memory draft of the active workout: [{ exerciseId, reps, weightKg, durationSeconds }]
  draftSets: [],

  loadExercises: async () => {
    const exercises = await db.exercises.toArray();
    set({ exercises });
  },

  loadWorkouts: async () => {
    const workouts = await db.workouts.orderBy('date').reverse().toArray();
    set({ workouts });
  },

  loadPersonalRecords: async () => {
    const personalRecords = await db.personalRecords.orderBy('achievedAt').reverse().toArray();
    set({ personalRecords });
  },

  addCustomExercise: async ({ name, kind, muscleGroup, isTime = false }) => {
    await db.exercises.add({ name, kind, muscleGroup, isTime, isCustom: true });
    await get().loadExercises();
  },

  addDraftSet: (draftSet) => {
    set((s) => ({ draftSets: [...s.draftSets, draftSet] }));
  },

  removeDraftSet: (index) => {
    set((s) => ({ draftSets: s.draftSets.filter((_, i) => i !== index) }));
  },

  clearDraft: () => set({ draftSets: [] }),

  // Persists workout + sets, detects PRs, awards XP. Returns
  // { xpResult, newPRs } for the UI to celebrate with.
  finishWorkout: async (note = '') => {
    const draftSets = get().draftSets;
    if (draftSets.length === 0) return null;

    const workoutId = await db.workouts.add({
      date: getLocalDateKey(),
      startedAt: new Date().toISOString(),
      note,
      xpAwarded: 0,
    });

    await db.workoutSets.bulkAdd(
      draftSets.map((s, i) => ({
        workoutId,
        exerciseId: s.exerciseId,
        setIndex: i,
        reps: s.reps ?? null,
        weightKg: s.weightKg ?? null,
        durationSeconds: s.durationSeconds ?? null,
      }))
    );

    const exercises = await db.exercises.toArray();
    const exercisesById = Object.fromEntries(exercises.map((e) => [e.id, e]));
    const existingPRs = await db.personalRecords.toArray();
    const newPRs = detectPRs(draftSets, exercisesById, existingPRs);

    const achievedAt = new Date().toISOString();
    for (const pr of newPRs) {
      await db.personalRecords.add({ ...pr, achievedAt, workoutId });
    }

    const { awardXp } = usePlayerStore.getState();
    const xpAmount = workoutXp(draftSets.length);
    let xpResult = await awardXp({ source: 'workout', amount: xpAmount, refId: workoutId });
    await db.workouts.update(workoutId, { xpAwarded: xpAmount });

    for (const pr of newPRs) {
      const prResult = await awardXp({ source: 'pr', amount: XP.personalRecord, refId: pr.exerciseId });
      xpResult = {
        amount: xpResult.amount + prResult.amount,
        leveledUp: xpResult.leveledUp || prResult.leveledUp,
        newLevel: prResult.newLevel,
      };
    }

    set({ draftSets: [] });
    await get().loadWorkouts();
    await get().loadPersonalRecords();
    return { xpResult, newPRs };
  },

  getSetsForWorkout: async (workoutId) => {
    return await db.workoutSets.where('workoutId').equals(workoutId).toArray();
  },
}));
