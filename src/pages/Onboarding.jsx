import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../stores/settingsStore';
import { usePlayerStore } from '../stores/playerStore';

const SLIDES = [
  { icon: '🌱', key: 'welcome' },
  { icon: '✅', key: 'habitsIntro' },
  { icon: '💪', key: 'fitnessIntro' },
  { icon: '⚔️', key: 'journeyIntro' },
];

export default function Onboarding() {
  const { t } = useTranslation();
  const { completeOnboarding } = useSettingsStore();
  const setHeroName = usePlayerStore((s) => s.setHeroName);
  const [step, setStep] = useState(0);
  const [heroName, setHeroNameInput] = useState('');

  const isSlide = step < SLIDES.length;
  const isHeroStep = step === SLIDES.length;

  const handleFinish = async () => {
    await setHeroName(heroName.trim() || t('onboarding.defaultHeroName'));
    await completeOnboarding();
  };

  return (
    <div className="min-h-screen bg-amber-50 dark:bg-black flex flex-col items-center justify-center p-6">
      {isSlide && (
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-6">{SLIDES[step].icon}</div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {t(`onboarding.${SLIDES[step].key}`)}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            {t(`onboarding.${SLIDES[step].key}Desc`)}
          </p>
          <button onClick={() => setStep((s) => s + 1)}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm">
            {t('onboarding.next')}
          </button>
          <div className="flex gap-1.5 justify-center mt-6">
            {SLIDES.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i === step ? 'bg-amber-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
            ))}
          </div>
        </div>
      )}

      {isHeroStep && (
        <div className="text-center max-w-sm w-full">
          <div className="text-6xl mb-6">🛡️</div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {t('onboarding.heroName')}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
            {t('onboarding.heroNameDesc')}
          </p>
          <input
            type="text"
            value={heroName}
            onChange={(e) => setHeroNameInput(e.target.value)}
            placeholder={t('onboarding.defaultHeroName')}
            className="w-full px-4 py-3 mb-6 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm text-center focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button onClick={handleFinish}
            className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm">
            {t('onboarding.start')}
          </button>
        </div>
      )}
    </div>
  );
}
