import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../stores/settingsStore';

const SLIDES = ['welcome', 'addTasks', 'punishmentsIntro', 'cityIntro'];
// Description keys in ar.json/en.json don't all follow `${slide}Desc` — the
// last two slide titles are suffixed "Intro" but their description keys
// aren't (onboarding.punishmentsDesc, onboarding.cityDesc), so they're
// listed explicitly here rather than derived from SLIDES.
const SLIDE_DESC_KEYS = ['welcomeDesc', 'addTasksDesc', 'punishmentsDesc', 'cityDesc'];

export default function Onboarding() {
  const { t } = useTranslation();
  const { setDifficulty, completeOnboarding } = useSettingsStore();
  const [step, setStep] = useState(0);
  const [selectedLevel, setSelectedLevel] = useState('beginner');

  const isSlide = step < SLIDES.length;
  const isLevelSelect = step === SLIDES.length;

  const handleNext = () => setStep((s) => s + 1);
  const handleFinish = async () => {
    await setDifficulty(selectedLevel);
    await completeOnboarding();
  };

  const levels = ['beginner', 'intermediate', 'advanced'];

  return (
    <div className="min-h-screen bg-amber-50 dark:bg-gray-950 flex flex-col items-center justify-center p-6">
      {isSlide && (
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-6">
            {['🌱', '📋', '⚡', '🏰'][step]}
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {t(`onboarding.${SLIDES[step]}`)}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            {t(`onboarding.${SLIDE_DESC_KEYS[step]}`)}
          </p>
          <button onClick={handleNext}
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

      {isLevelSelect && (
        <div className="text-center max-w-sm w-full">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
            {t('onboarding.selectLevel')}
          </h1>
          <div className="flex flex-col gap-3 mb-8">
            {levels.map((lv) => (
              <button key={lv} onClick={() => setSelectedLevel(lv)}
                className={`w-full py-3 rounded-xl text-sm font-bold transition-colors ${
                  selectedLevel === lv
                    ? 'bg-amber-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
                }`}>
                {t(`settings.${lv}`)}
              </button>
            ))}
          </div>
          <button onClick={handleFinish}
            className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold text-sm">
            {t('onboarding.start')}
          </button>
        </div>
      )}
    </div>
  );
}
