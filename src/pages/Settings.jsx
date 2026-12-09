import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import { useSettingsStore } from '../stores/settingsStore';
import { useState } from 'react';
import i18n from '../i18n';
import { downloadReminder } from '../utils/reminderIcs';
import { getApiKey, setApiKey } from '../ai/coach';

const WATER_OPTIONS = [6, 8, 10, 12];

export default function Settings() {
  const { t } = useTranslation();
  const { language, theme, waterGoal, setLanguage, setTheme, setWaterGoal } = useSettingsStore();

  const [reminderTime, setReminderTime] = useState('20:00');
  const [apiKey, setApiKeyInput] = useState(getApiKey());
  const [keySaved, setKeySaved] = useState(false);

  const saveKey = () => {
    setApiKey(apiKey);
    setKeySaved(true);
    setTimeout(() => setKeySaved(false), 2000);
  };

  const handleReminder = () => {
    localStorage.setItem('hasad.reminderAdded', '1');
    downloadReminder({
      time: reminderTime,
      title: t('reminder.title'),
      description: t('reminder.description'),
      url: window.location.origin + '/hasad-app/',
    });
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <PageLayout title={t('settings.title')}>
      <div className="flex flex-col gap-6">
        <Section label={t('settings.language')}>
          <ToggleGroup value={language} onChange={handleLanguageChange}
            options={[
              { value: 'ar', label: 'العربية' },
              { value: 'en', label: 'English' },
            ]}
          />
        </Section>

        <Section label={t('settings.theme')}>
          <ToggleGroup value={theme} onChange={setTheme}
            options={[
              { value: 'light', label: t('settings.light') },
              { value: 'dark', label: t('settings.dark') },
              { value: 'system', label: t('settings.system') },
            ]}
          />
        </Section>

        <Section label={t('settings.waterGoal')}>
          <ToggleGroup value={waterGoal} onChange={setWaterGoal}
            options={WATER_OPTIONS.map((n) => ({ value: n, label: `${n} 🥤` }))}
          />
        </Section>

        <Section label={`⏰ ${t('reminder.section')}`}>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-2 leading-relaxed">{t('reminder.hint')}</p>
          <div className="flex gap-2">
            <input type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100" />
            <button onClick={handleReminder}
              className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors">
              {t('reminder.add')}
            </button>
          </div>
        </Section>

        <Section label={`🤖 ${t('coach.keySection')}`}>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-2 leading-relaxed">
            {t('coach.keyHint')}{' '}
            <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noreferrer" className="text-amber-600 underline">
              {t('coach.getKey')}
            </a>
          </p>
          <div className="flex gap-2">
            <input type="password" dir="ltr" value={apiKey} onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="sk-or-... / sk-ant-..." autoComplete="off"
              className="flex-1 min-w-0 px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100" />
            <button onClick={saveKey}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold">
              {keySaved ? '✓' : t('coach.saveKey')}
            </button>
          </div>
        </Section>
      </div>
    </PageLayout>
  );
}

function Section({ label, children }) {
  return (
    <div>
      <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 block">{label}</label>
      {children}
    </div>
  );
}

function ToggleGroup({ value, onChange, options }) {
  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
            value === o.value
              ? 'bg-amber-500 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
          }`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
