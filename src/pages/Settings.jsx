import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import { useSettingsStore } from '../stores/settingsStore';
import i18n from '../i18n';

const WATER_OPTIONS = [6, 8, 10, 12];

export default function Settings() {
  const { t } = useTranslation();
  const { language, theme, waterGoal, setLanguage, setTheme, setWaterGoal } = useSettingsStore();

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
