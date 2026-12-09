import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../stores/settingsStore';
import { usePlayerStore } from '../stores/playerStore';
import { db } from '../db/database';

// Starter habits so the first screen after onboarding already has a day to
// win. Each maps to a default category by its icon key.
export const STARTER_HABITS = [
  { key: 'pray', icon: '🕌', category: 'worship' },
  { key: 'quran', icon: '📖', category: 'worship' },
  { key: 'read', icon: '📚', category: 'reading' },
  { key: 'learn', icon: '🧠', category: 'study' },
  { key: 'exercise', icon: '💪', category: 'sports' },
  { key: 'walk', icon: '🚶', category: 'health' },
  { key: 'journal', icon: '✍️', category: 'creativity' },
  { key: 'sleep', icon: '😴', category: 'health' },
];
const DEFAULT_PICKS = ['read', 'exercise', 'learn'];
const MAX_PICKS = 5;

export default function Onboarding() {
  const { t } = useTranslation();
  const { completeOnboarding } = useSettingsStore();
  const setHeroName = usePlayerStore((s) => s.setHeroName);
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState(DEFAULT_PICKS);
  const [heroName, setHeroNameInput] = useState('');

  const togglePick = (key) => {
    setPicks((p) => (p.includes(key) ? p.filter((k) => k !== key)
      : p.length >= MAX_PICKS ? p : [...p, key]));
  };

  const handleFinish = async () => {
    const categories = await db.categories.toArray();
    const now = new Date().toISOString();
    const rows = STARTER_HABITS.filter((h) => picks.includes(h.key)).map((h) => ({
      name: t(`onboarding.starter.${h.key}`),
      categoryId: categories.find((c) => c.icon === h.category)?.id ?? categories[0]?.id,
      recurrence: 'daily',
      recurrenceDays: [],
      priority: 'important',
      createdAt: now,
    }));
    if (rows.length > 0 && (await db.habits.count()) === 0) await db.habits.bulkAdd(rows);
    await setHeroName(heroName.trim() || t('onboarding.defaultHeroName'));
    await completeOnboarding();
  };

  const btn = 'w-full py-3 rounded-xl text-white font-bold text-sm';

  return (
    <div className="min-h-screen bg-amber-50 dark:bg-black flex flex-col items-center justify-center p-6">
      {step === 0 && (
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-6">🌱</div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{t('onboarding.welcome')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">{t('onboarding.welcomeDesc')}</p>
          <button onClick={() => setStep(1)} className={`${btn} bg-amber-500 hover:bg-amber-600`}>
            {t('onboarding.next')}
          </button>
        </div>
      )}

      {step === 1 && (
        <div className="text-center max-w-sm w-full">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{t('onboarding.pickHabits')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 leading-relaxed">{t('onboarding.pickHabitsDesc')}</p>
          <div className="grid grid-cols-2 gap-2 mb-6">
            {STARTER_HABITS.map((h) => {
              const on = picks.includes(h.key);
              return (
                <button key={h.key} type="button" onClick={() => togglePick(h.key)}
                  className={`p-3 rounded-xl text-xs font-bold border-2 transition-colors ${
                    on ? 'border-amber-500 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200'
                      : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300'
                  }`}>
                  <span className="text-lg block mb-1">{h.icon}</span>
                  {t(`onboarding.starter.${h.key}`)}
                </button>
              );
            })}
          </div>
          <button onClick={() => setStep(2)} disabled={picks.length === 0}
            className={`${btn} bg-amber-500 hover:bg-amber-600 disabled:opacity-40`}>
            {t('onboarding.next')}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="text-center max-w-sm w-full">
          <div className="text-6xl mb-6">🛡️</div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{t('onboarding.heroName')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">{t('onboarding.heroNameDesc')}</p>
          <input
            type="text"
            value={heroName}
            onChange={(e) => setHeroNameInput(e.target.value)}
            placeholder={t('onboarding.defaultHeroName')}
            className="w-full px-4 py-3 mb-6 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm text-center focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button onClick={handleFinish} className={`${btn} bg-green-500 hover:bg-green-600`}>
            {t('onboarding.start')}
          </button>
        </div>
      )}

      <div className="flex gap-1.5 justify-center mt-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`w-2 h-2 rounded-full ${i === step ? 'bg-amber-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
        ))}
      </div>
    </div>
  );
}
