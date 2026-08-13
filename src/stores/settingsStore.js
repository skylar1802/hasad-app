import { create } from 'zustand';
import { db } from '../db/database';
import i18n from '../i18n';

export const useSettingsStore = create((set) => ({
  language: 'ar',
  theme: 'system',
  waterGoal: 8,
  onboardingCompleted: false,

  loadSettings: async () => {
    const settings = await db.settings.toCollection().first();
    if (settings) {
      set({
        language: settings.language,
        theme: settings.theme,
        waterGoal: settings.waterGoal ?? 8,
        onboardingCompleted: settings.onboardingCompleted,
      });
      document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
      await i18n.changeLanguage(settings.language);
    }
  },

  setLanguage: async (language) => {
    set({ language });
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    await i18n.changeLanguage(language);
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { language });
  },

  setTheme: async (theme) => {
    set({ theme });
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { theme });
  },

  setWaterGoal: async (waterGoal) => {
    set({ waterGoal });
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { waterGoal });
  },

  completeOnboarding: async () => {
    set({ onboardingCompleted: true });
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { onboardingCompleted: true });
  },
}));
