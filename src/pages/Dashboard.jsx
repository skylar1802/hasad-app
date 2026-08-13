import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import StatCard from '../components/Stats/StatCard';
import BarChart from '../components/Charts/BarChart';
import LineChart from '../components/Charts/LineChart';
import Heatmap from '../components/Habits/Heatmap';
import { exerciseName } from '../components/Fitness/ExercisePicker';
import { useHabitStore } from '../stores/habitStore';
import { useWorkoutStore } from '../stores/workoutStore';
import { useSettingsStore } from '../stores/settingsStore';
import {
  getWeeklyXp, getWorkoutVolume, getCompletionSeries, getWaterSeries, getSummary,
} from '../utils/dashboardData';

export default function Dashboard() {
  const { t } = useTranslation();
  const { habits, loadHabits } = useHabitStore();
  const { exercises, personalRecords, loadExercises, loadPersonalRecords } = useWorkoutStore();
  const waterGoal = useSettingsStore((s) => s.waterGoal);
  const [summary, setSummary] = useState(null);
  const [weeklyXp, setWeeklyXp] = useState([]);
  const [volume, setVolume] = useState([]);
  const [completion, setCompletion] = useState([]);
  const [water, setWater] = useState([]);

  useEffect(() => {
    loadHabits();
    loadExercises();
    loadPersonalRecords();
    getSummary().then(setSummary);
    getWeeklyXp().then(setWeeklyXp);
    getWorkoutVolume().then(setVolume);
    getWaterSeries().then(setWater);
  }, [loadHabits, loadExercises, loadPersonalRecords]);

  useEffect(() => {
    if (habits.length > 0) getCompletionSeries(habits).then(setCompletion);
  }, [habits]);

  const exercisesById = Object.fromEntries(exercises.map((e) => [e.id, e]));

  return (
    <PageLayout title={t('nav.dashboard')}>
      <div className="flex flex-col gap-4">
        {summary && (
          <div className="grid grid-cols-2 gap-2">
            <StatCard label={`⭐ ${t('dashboard.level')}`} value={summary.level} />
            <StatCard label="✨ XP" value={summary.xp} />
            <StatCard label={`🔥 ${t('dashboard.bestStreak')}`} value={summary.bestStreak} />
            <StatCard label={`⚔️ ${t('dashboard.stage')}`} value={summary.stage} />
          </div>
        )}

        <ChartCard title={t('dashboard.weeklyXp')}>
          <BarChart data={weeklyXp} colorClass="bg-amber-500 dark:bg-amber-600" />
        </ChartCard>

        <ChartCard title={t('dashboard.completionRate')}>
          <LineChart data={completion} strokeClass="text-green-500 dark:text-green-600"
            formatValue={(v) => `${v}%`} maxValue={100} />
        </ChartCard>

        <ChartCard title={t('dashboard.waterTrend')}>
          <LineChart data={water} strokeClass="text-sky-500 dark:text-sky-600" goal={waterGoal} />
        </ChartCard>

        <ChartCard title={t('dashboard.workoutVolume')}>
          <BarChart data={volume} colorClass="bg-purple-500 dark:bg-purple-600"
            formatValue={(v) => `${v}kg`} />
        </ChartCard>

        {personalRecords.length > 0 && (
          <ChartCard title={`🏆 ${t('fitness.personalRecords')}`}>
            <div className="flex flex-col gap-1.5">
              {personalRecords.slice(0, 5).map((pr) => {
                const ex = exercisesById[pr.exerciseId];
                return (
                  <div key={pr.id} className="flex justify-between text-xs">
                    <span className="text-gray-700 dark:text-gray-300">{ex ? exerciseName(ex, t) : '?'}</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums" dir="ltr">
                      {pr.type === 'maxWeight' ? `${pr.value} kg` : pr.type === 'maxDuration' ? `${pr.value}s` : `× ${pr.value}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </ChartCard>
        )}

        <ChartCard title={t('heatmap.title')}>
          <Heatmap habits={habits} days={84} compact />
        </ChartCard>
      </div>
    </PageLayout>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">{title}</p>
      {children}
    </div>
  );
}
