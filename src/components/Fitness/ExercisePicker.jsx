import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWorkoutStore } from '../../stores/workoutStore';
import { MUSCLE_GROUPS } from '../../data/exerciseLibrary';

export function exerciseName(exercise, t) {
  return exercise.isCustom ? exercise.name : t(`exercises.${exercise.nameKey}`);
}

export default function ExercisePicker({ onSelect }) {
  const { t } = useTranslation();
  const { exercises, addCustomExercise } = useWorkoutStore();
  const [group, setGroup] = useState('all');
  const [showCustom, setShowCustom] = useState(false);
  const [customForm, setCustomForm] = useState({ name: '', kind: 'weighted', muscleGroup: 'chest' });

  const filtered = group === 'all' ? exercises : exercises.filter((e) => e.muscleGroup === group);

  const handleAddCustom = async (e) => {
    e.preventDefault();
    if (!customForm.name.trim()) return;
    await addCustomExercise(customForm);
    setShowCustom(false);
    setCustomForm({ name: '', kind: 'weighted', muscleGroup: 'chest' });
  };

  return (
    <div className="p-4 flex flex-col gap-3 max-h-[60vh] overflow-y-auto">
      <div className="flex gap-1.5 flex-wrap">
        {['all', ...MUSCLE_GROUPS].map((g) => (
          <button key={g} onClick={() => setGroup(g)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
              group === g ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
            }`}>
            {t(`fitness.groups.${g}`)}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        {filtered.map((ex) => (
          <button key={ex.id} onClick={() => onSelect(ex)}
            className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 hover:bg-amber-50 dark:hover:bg-amber-900/20 text-start transition-colors">
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{exerciseName(ex, t)}</span>
            <span className="text-[10px] text-gray-400">
              {ex.kind === 'weighted' ? '🏋️' : ex.isTime ? '⏱️' : '💪'} {t(`fitness.groups.${ex.muscleGroup}`)}
            </span>
          </button>
        ))}
      </div>

      {!showCustom ? (
        <button onClick={() => setShowCustom(true)}
          className="py-2.5 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 text-xs font-bold text-gray-500 dark:text-gray-400">
          + {t('fitness.addCustom')}
        </button>
      ) : (
        <form onSubmit={handleAddCustom} className="flex flex-col gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-900">
          <input type="text" autoFocus placeholder={t('fitness.exerciseName')}
            value={customForm.name}
            onChange={(e) => setCustomForm((f) => ({ ...f, name: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100" />
          <div className="flex gap-2">
            {['weighted', 'bodyweight'].map((k) => (
              <button type="button" key={k} onClick={() => setCustomForm((f) => ({ ...f, kind: k }))}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold ${
                  customForm.kind === k ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                }`}>
                {t(`fitness.${k}`)}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {MUSCLE_GROUPS.map((g) => (
              <button type="button" key={g} onClick={() => setCustomForm((f) => ({ ...f, muscleGroup: g }))}
                className={`px-2 py-1 rounded-full text-[10px] ${
                  customForm.muscleGroup === g ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                }`}>
                {t(`fitness.groups.${g}`)}
              </button>
            ))}
          </div>
          <button type="submit" className="py-2 rounded-lg bg-green-500 text-white text-xs font-bold">
            {t('fitness.save')}
          </button>
        </form>
      )}
    </div>
  );
}
