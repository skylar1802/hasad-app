import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import Toast from '../components/Common/Toast';
import LevelUpModal from '../components/Game/LevelUpModal';
import WorkoutLogger from '../components/Fitness/WorkoutLogger';
import WaterTracker from '../components/Fitness/WaterTracker';
import MealLog from '../components/Fitness/MealLog';
import { exerciseName } from '../components/Fitness/ExercisePicker';
import { useWorkoutStore } from '../stores/workoutStore';
import { useNutritionStore } from '../stores/nutritionStore';
import { usePlayerStore } from '../stores/playerStore';

const SECTIONS = ['workout', 'water', 'meals'];

export default function Fitness() {
  const { t } = useTranslation();
  const [section, setSection] = useState('workout');
  const [toast, setToast] = useState('');
  const [levelUp, setLevelUp] = useState(null);
  const { exercises, loadExercises, loadWorkouts, loadPersonalRecords, personalRecords } = useWorkoutStore();
  const loadToday = useNutritionStore((s) => s.loadToday);
  const loadPlayer = usePlayerStore((s) => s.loadPlayer);

  useEffect(() => {
    loadExercises();
    loadWorkouts();
    loadPersonalRecords();
    loadToday();
    loadPlayer();
  }, [loadExercises, loadWorkouts, loadPersonalRecords, loadToday, loadPlayer]);

  const handleXp = (xpResult) => {
    if (xpResult.leveledUp) setLevelUp(xpResult.newLevel);
    if (xpResult.amount > 0) setToast(`+${xpResult.amount} XP`);
    loadPlayer();
  };

  const handleWorkoutFinished = ({ xpResult, newPRs }) => {
    if (xpResult.leveledUp) setLevelUp(xpResult.newLevel);
    const prText = newPRs.length > 0 ? ` 🏆 ${t('fitness.newPR', { count: newPRs.length })}` : '';
    setToast(`+${xpResult.amount} XP${prText}`);
    loadPlayer();
  };

  const exercisesById = Object.fromEntries(exercises.map((e) => [e.id, e]));

  return (
    <PageLayout title={t('nav.fitness')}>
      <div className="flex gap-2 mb-4">
        {SECTIONS.map((s) => (
          <button key={s} onClick={() => setSection(s)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${
              section === s
                ? 'bg-amber-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
            }`}>
            {t(`fitness.sections.${s}`)}
          </button>
        ))}
      </div>

      {section === 'workout' && (
        <div className="flex flex-col gap-4">
          <WorkoutLogger onFinished={handleWorkoutFinished} />

          {personalRecords.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                🏆 {t('fitness.personalRecords')}
              </p>
              <div className="flex flex-col gap-1.5">
                {personalRecords.slice(0, 5).map((pr) => {
                  const ex = exercisesById[pr.exerciseId];
                  return (
                    <div key={pr.id} className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/15 border border-amber-200 dark:border-amber-800 text-xs">
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {ex ? exerciseName(ex, t) : '?'}
                      </span>
                      <span className="font-bold text-amber-700 dark:text-amber-300 tabular-nums" dir="ltr">
                        {pr.type === 'maxWeight' ? `${pr.value} kg`
                          : pr.type === 'maxDuration' ? `${pr.value}s`
                          : `× ${pr.value}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {section === 'water' && <WaterTracker onXp={handleXp} />}
      {section === 'meals' && <MealLog onXp={handleXp} />}

      <Toast message={toast} onClose={() => setToast('')} />
      <LevelUpModal level={levelUp} open={levelUp != null} onClose={() => setLevelUp(null)} />
    </PageLayout>
  );
}
