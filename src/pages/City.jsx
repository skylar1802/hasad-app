import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import CastleView from '../components/City/CastleView';
import BadgeGrid from '../components/City/BadgeGrid';
import { useCityStore } from '../stores/cityStore';

export default function City() {
  const { t } = useTranslation();
  const { castle, buildings, badges, loadCity } = useCityStore();

  useEffect(() => { loadCity(); }, [loadCity]);

  return (
    <PageLayout title={t('city.title')}>
      <div className="flex flex-col items-center gap-4">
        <CastleView level={castle.level} width={340} height={240} />
        <div className="text-center">
          <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{t('city.castle')}</p>
          <p className="text-xs text-gray-400">{t('city.stage', { n: castle.level })}</p>
        </div>
      </div>

      {buildings.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">{t('city.buildings')}</h2>
          <div className="grid grid-cols-3 gap-2">
            {buildings.map((b) => (
              <div key={b.id} className="text-center p-3 bg-white dark:bg-gray-900 rounded-xl shadow-sm">
                <div className="text-2xl mb-1">
                  {b.level >= 4 ? '🏛️' : b.level >= 2 ? '🏗️' : '🏚️'}
                </div>
                <p className="text-[10px] text-gray-500">{t('city.stageLabel', { n: b.level })}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">{t('city.badges')}</h2>
        <BadgeGrid badges={badges} />
      </div>
    </PageLayout>
  );
}
