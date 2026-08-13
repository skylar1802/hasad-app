import { describe, it, expect } from 'vitest';
import { detectPRs } from '../prDetector';

const exercises = {
  1: { id: 1, kind: 'weighted' },
  2: { id: 2, kind: 'bodyweight' },
  3: { id: 3, kind: 'bodyweight', isTime: true },
};

describe('detectPRs', () => {
  it('detects a first-ever weight PR', () => {
    const prs = detectPRs([{ exerciseId: 1, reps: 8, weightKg: 60 }], exercises, []);
    expect(prs).toEqual([{ exerciseId: 1, type: 'maxWeight', value: 60 }]);
  });

  it('only beats the existing record', () => {
    const existing = [{ exerciseId: 1, type: 'maxWeight', value: 80 }];
    expect(detectPRs([{ exerciseId: 1, reps: 5, weightKg: 80 }], exercises, existing)).toEqual([]);
    expect(detectPRs([{ exerciseId: 1, reps: 5, weightKg: 82.5 }], exercises, existing))
      .toEqual([{ exerciseId: 1, type: 'maxWeight', value: 82.5 }]);
  });

  it('keeps only the best set per exercise in one workout', () => {
    const prs = detectPRs(
      [
        { exerciseId: 1, reps: 8, weightKg: 60 },
        { exerciseId: 1, reps: 5, weightKg: 70 },
        { exerciseId: 1, reps: 3, weightKg: 65 },
      ],
      exercises, []
    );
    expect(prs).toEqual([{ exerciseId: 1, type: 'maxWeight', value: 70 }]);
  });

  it('uses reps for bodyweight and duration for timed exercises', () => {
    const prs = detectPRs(
      [
        { exerciseId: 2, reps: 20 },
        { exerciseId: 3, durationSeconds: 90 },
      ],
      exercises, []
    );
    expect(prs).toContainEqual({ exerciseId: 2, type: 'maxReps', value: 20 });
    expect(prs).toContainEqual({ exerciseId: 3, type: 'maxDuration', value: 90 });
  });

  it('ignores unknown exercises and empty values', () => {
    expect(detectPRs([{ exerciseId: 99, reps: 10 }], exercises, [])).toEqual([]);
    expect(detectPRs([{ exerciseId: 1, reps: 8, weightKg: 0 }], exercises, [])).toEqual([]);
  });
});
