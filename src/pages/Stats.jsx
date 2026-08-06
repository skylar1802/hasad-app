import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import StatCard from '../components/Stats/StatCard';
import ProgressBar from '../components/Common/ProgressBar';
import { calculateStats } from '../utils/statsCalculator';

export default function Stats() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);

  useEffect(() => { calculateStats().then(setStats); }, []);

  if (!stats) return <PageLayout title={t('stats.title')}><p className="text-center text-gray-400 py-12">...</p></PageLayout>;

  return (
    <PageLayout title={t('stats.title')}>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard label={t('stats.completionRate')} value={`${stats.dailyRate}%`} sub={t('tasks.daily')} color="#c8922a" />
        <StatCard label={t('stats.streak')} value={`${stats.currentStreak}`} sub={`${t('stats.longestStreak')}: ${stats.longestStreak}`} color="#5c8a5c" />
      </div>

      {stats.categoryRates.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">{t('stats.completionRate')}</h2>
          <div className="flex flex-col gap-3">
            {stats.categoryRates.map((cat) => (
              <div key={cat.name}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{t(`categories.${cat.icon}`)}</span>
                  <span className="text-xs text-gray-400">{cat.rate}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className="h-2 rounded-full transition-all" style={{ width: `${cat.rate}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <StatCard label={t('punishments.completed')} value={stats.punishmentStats.completed} color="#5c8a5c" />
        <StatCard label={t('punishments.pending')} value={stats.punishmentStats.pending} color="#c75050" />
      </div>
    </PageLayout>
  );
}
