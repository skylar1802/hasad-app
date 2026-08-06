import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import CastleView from '../components/City/CastleView';
import BadgeGrid from '../components/City/BadgeGrid';
import { useCityStore } from '../stores/cityStore';

const BUILDING_ICONS = {
  sports:       ['⚽', '🏃', '🏅', '🏟️', '🏟️'],
  worship:      ['📿', '🕯️', '🕌', '🕌', '🕋'],
  study:        ['📝', '📚', '🏫', '🎓', '🎓'],
  work:         ['💼', '🖥️', '🏢', '🏢', '🏛️'],
  health:       ['💊', '🩺', '🏥', '🏥', '🏥'],
  reading:      ['📖', '📚', '📕', '📚', '🏛️'],
  organization: ['📋', '🗂️', '🗄️', '🏢', '🏛️'],
  creativity:   ['✏️', '🎨', '🖼️', '🎭', '🎭'],
  social:       ['👋', '🤝', '👥', '🏘️', '🏘️'],
  finance:      ['💵', '💰', '🏦', '🏦', '🏛️'],
};

function getBuildingEmoji(icon, level) {
  const icons = BUILDING_ICONS[icon] || ['🏚️', '🏗️', '🏗️', '🏛️', '🏛️'];
  return icons[Math.min(level, 5) - 1] || icons[0];
}

export default function City() {
  const { t } = useTranslation();
  const { castle, buildings, badges, loadCity } = useCityStore();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => { loadCity(); }, [loadCity]);

  return (
    <PageLayout title={t('city.title')}>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setShowGuide(!showGuide)}
          className="text-xs font-medium text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 transition-colors"
        >
          {showGuide ? t('city.guideHide') : t('city.guideShow')}
        </button>
      </div>

      {showGuide && (
        <div className="mb-5 p-4 bg-amber-50 dark:bg-gray-900 border border-amber-200 dark:border-gray-700 rounded-xl">
          <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400 mb-3">{t('city.guideTitle')}</h3>
          <div className="flex flex-col gap-2.5 text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            <div className="flex gap-2">
              <span className="shrink-0">🏰</span>
              <p>{t('city.guideCastle')}</p>
            </div>
            <div className="flex gap-2">
              <span className="shrink-0">🏗️</span>
              <p>{t('city.guideBuildings')}</p>
            </div>
            <div className="flex gap-2">
              <span className="shrink-0">📊</span>
              <p>{t('city.guideLevels')}</p>
            </div>
            <div className="flex gap-2 mt-1 p-2 bg-amber-100/60 dark:bg-amber-900/20 rounded-lg">
              <span className="shrink-0">💡</span>
              <p className="font-medium text-amber-700 dark:text-amber-300">{t('city.guideTip')}</p>
            </div>
          </div>
        </div>
      )}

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
              <div key={b.id} className="text-center p-3 bg-gray-50 dark:bg-gray-900 rounded-xl shadow-sm">
                <div className="text-3xl mb-1">
                  {getBuildingEmoji(b.icon, b.level)}
                </div>
                <p className="text-[10px] font-medium text-gray-700 dark:text-gray-300 mb-0.5">
                  {b.icon ? t(`categories.${b.icon}`) : ''}
                </p>
                <div className="flex justify-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div key={s} className={`w-1.5 h-1.5 rounded-full ${s <= b.level ? 'bg-amber-500' : 'bg-gray-300 dark:bg-gray-700'}`} />
                  ))}
                </div>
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
