import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import PageLayout from '../components/Layout/PageLayout';
import HabitCard from '../components/Habits/HabitCard';
import ProgressBar from '../components/Common/ProgressBar';
import Toast from '../components/Common/Toast';
import XPBar from '../components/Game/XPBar';
import LevelUpModal from '../components/Game/LevelUpModal';
import { useTodayHabits } from '../hooks/useTodayHabits';
import { useBattleUnlock, UNLOCK_THRESHOLD } from '../hooks/useBattleUnlock';
import { getRandomQuote } from '../utils/quotes';
import { useStreakStore } from '../stores/streakStore';
import { usePlayerStore } from '../stores/playerStore';
import { getNextMilestone } from '../utils/milestones';

export default function Home() {
  const { t } = useTranslation();
  const { todayHabits, completedIds, completeHabit, uncompleteHabit, doneCount, completionRate } = useTodayHabits();
  const [toast, setToast] = useState('');
  const [lastQuote, setLastQuote] = useState('');
  const [levelUp, setLevelUp] = useState(null);
  const { streaks, loadStreaks } = useStreakStore();
  const { player, loadPlayer } = usePlayerStore();
  const { unlocked, foughtToday, canBattle, wonToday } = useBattleUnlock(completionRate, todayHabits.length);

  useEffect(() => {
    loadStreaks();
    loadPlayer();
  }, [loadStreaks, loadPlayer]);

  const bestStreak = streaks.reduce((best, s) => (s.currentDays > (best?.currentDays || 0) ? s : best), null);
  const nextMilestone = bestStreak ? getNextMilestone(bestStreak.currentDays) : null;

  const handleComplete = async (habitId) => {
    if (completedIds.has(habitId)) {
      await uncompleteHabit(habitId);
      await loadStreaks();
      await loadPlayer();
      return;
    }
    const result = await completeHabit(habitId);
    await loadStreaks();
    if (!result) return;

    if (result.leveledUp) setLevelUp(result.newLevel);

    const newDone = doneCount + 1;
    const category = newDone === todayHabits.length ? 'allDone' : 'habitDone';
    const quote = getRandomQuote(category, lastQuote);
    setLastQuote(quote);
    const freezeNote = result.usedFreeze ? ` — ${t('home.freezeUsed')}` : '';
    setToast(`+${result.amount} XP — ${quote}${freezeNote}`);
  };

  const remainingToUnlock = Math.max(1, Math.ceil(todayHabits.length * UNLOCK_THRESHOLD) - doneCount);

  return (
    <PageLayout title={t('home.today')}>
      {player && <div className="mb-4"><XPBar xp={player.xp} /></div>}

      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {t('home.progress', { done: doneCount, total: todayHabits.length })}
          </span>
          <span className="text-xs text-gray-400">{Math.round((doneCount / (todayHabits.length || 1)) * 100)}%</span>
        </div>
        <ProgressBar value={doneCount} max={todayHabits.length} />
      </div>

      {todayHabits.length > 0 && (
        <Link
          to="/journey"
          className={`block mb-4 p-4 rounded-xl border text-center transition-colors ${
            canBattle
              ? 'bg-gradient-to-l from-purple-500/15 to-amber-500/15 border-purple-300 dark:border-purple-700'
              : foughtToday && unlocked
                ? 'bg-green-50 dark:bg-green-900/15 border-green-200 dark:border-green-800'
                : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800'
          }`}
        >
          {canBattle ? (
            <>
              <p className="text-2xl mb-1">⚔️</p>
              <p className="text-sm font-bold text-purple-700 dark:text-purple-300">{t('home.battleReady')}</p>
            </>
          ) : foughtToday && unlocked ? (
            <p className="text-sm font-bold text-green-700 dark:text-green-300">
              {wonToday ? `✅ ${t('home.battleDone')}` : `🌙 ${t('home.battleTomorrow')}`}
            </p>
          ) : (
            <>
              <p className="text-2xl mb-1">🔒</p>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {t('home.battleLocked', { count: remainingToUnlock })}
              </p>
            </>
          )}
        </Link>
      )}

      <Link to="/coach"
        className="flex items-center justify-center gap-2 mb-4 p-3 rounded-xl bg-purple-50 dark:bg-purple-900/15 border border-purple-200 dark:border-purple-800 text-xs text-purple-700 dark:text-purple-300 font-bold">
        🤖 {t('coach.homeCta')}
      </Link>

      {!localStorage.getItem('hasad.reminderAdded') && (
        <Link to="/settings"
          className="block mb-4 p-3 rounded-xl bg-sky-50 dark:bg-sky-900/15 border border-sky-200 dark:border-sky-800 text-xs text-sky-700 dark:text-sky-300 text-center font-medium">
          ⏰ {t('reminder.homeCta')}
        </Link>
      )}

      {nextMilestone && (
        <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/15 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-300 text-center font-medium">
          {t('home.nextMilestone', { days: nextMilestone.remaining, milestone: t(`milestones.${nextMilestone.key}`) })}
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {todayHabits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            completed={completedIds.has(habit.id)}
            onComplete={handleComplete}
          />
        ))}
        {todayHabits.length === 0 && (
          <p className="text-center text-gray-400 py-12 text-sm">{t('home.noHabits')}</p>
        )}
      </div>

      <Toast message={toast} onClose={() => setToast('')} />
      <LevelUpModal level={levelUp} open={levelUp != null} onClose={() => setLevelUp(null)} />
    </PageLayout>
  );
}
