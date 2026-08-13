import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../Common/Modal';
import ExercisePicker, { exerciseName } from './ExercisePicker';
import { useWorkoutStore } from '../../stores/workoutStore';

export default function WorkoutLogger({ onFinished }) {
  const { t } = useTranslation();
  const { exercises, draftSets, addDraftSet, removeDraftSet, finishWorkout, personalRecords } = useWorkoutStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeExercise, setActiveExercise] = useState(null);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');
  const [duration, setDuration] = useState('');

  const exercisesById = Object.fromEntries(exercises.map((e) => [e.id, e]));

  // Prefill weight with the exercise's current PR as a starting hint
  useEffect(() => {
    if (!activeExercise) return;
    const pr = personalRecords.find(
      (p) => p.exerciseId === activeExercise.id && p.type === 'maxWeight'
    );
    setWeight(pr ? String(pr.value) : '');
    setReps('');
    setDuration('');
  }, [activeExercise, personalRecords]);

  const handleAddSet = (e) => {
    e.preventDefault();
    if (!activeExercise) return;
    const isTimed = activeExercise.kind === 'bodyweight' && activeExercise.isTime;
    if (isTimed) {
      if (!duration || +duration <= 0) return;
      addDraftSet({ exerciseId: activeExercise.id, durationSeconds: +duration });
    } else if (activeExercise.kind === 'weighted') {
      if (!reps || +reps <= 0 || !weight || +weight <= 0) return;
      addDraftSet({ exerciseId: activeExercise.id, reps: +reps, weightKg: +weight });
    } else {
      if (!reps || +reps <= 0) return;
      addDraftSet({ exerciseId: activeExercise.id, reps: +reps });
    }
  };

  const handleFinish = async () => {
    const result = await finishWorkout();
    setActiveExercise(null);
    if (result && onFinished) onFinished(result);
  };

  const isTimed = activeExercise?.kind === 'bodyweight' && activeExercise?.isTime;

  return (
    <div className="flex flex-col gap-3">
      <button onClick={() => setPickerOpen(true)}
        className="py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold transition-colors">
        {activeExercise ? `${t('fitness.exercise')}: ${exerciseName(activeExercise, t)}` : `+ ${t('fitness.chooseExercise')}`}
      </button>

      {activeExercise && (
        <form onSubmit={handleAddSet} className="flex gap-2 items-end">
          {isTimed ? (
            <Field label={t('fitness.seconds')} value={duration} onChange={setDuration} />
          ) : (
            <>
              <Field label={t('fitness.reps')} value={reps} onChange={setReps} />
              {activeExercise.kind === 'weighted' && (
                <Field label={t('fitness.kg')} value={weight} onChange={setWeight} step="0.5" />
              )}
            </>
          )}
          <button type="submit"
            className="px-4 py-2 rounded-xl bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm font-bold h-[38px]">
            + {t('fitness.set')}
          </button>
        </form>
      )}

      {draftSets.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {draftSets.map((s, i) => {
            const ex = exercisesById[s.exerciseId];
            return (
              <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-900 text-xs">
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {ex ? exerciseName(ex, t) : '?'}
                </span>
                <span className="text-gray-500 tabular-nums" dir="ltr">
                  {s.durationSeconds != null
                    ? `${s.durationSeconds}s`
                    : s.weightKg != null
                      ? `${s.reps} × ${s.weightKg}kg`
                      : `× ${s.reps}`}
                </span>
                <button onClick={() => removeDraftSet(i)} className="text-gray-400 hover:text-red-500">✕</button>
              </div>
            );
          })}
          <button onClick={handleFinish}
            className="mt-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-bold transition-colors">
            {t('fitness.finishWorkout', { count: draftSets.length })}
          </button>
        </div>
      )}

      <Modal open={pickerOpen} onClose={() => setPickerOpen(false)} title={t('fitness.chooseExercise')}>
        <ExercisePicker onSelect={(ex) => { setActiveExercise(ex); setPickerOpen(false); }} />
      </Modal>
    </div>
  );
}

function Field({ label, value, onChange, step = '1' }) {
  return (
    <label className="flex-1">
      <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 block mb-1">{label}</span>
      <input type="number" min="0" step={step} value={value} inputMode="decimal"
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100" />
    </label>
  );
}
