import { create } from 'zustand';
import { db } from '../db/database';

export const useSettingsStore = create((set) => ({
  difficulty: 'beginner',
  language: 'ar',
  theme: 'system',
  onboardingCompleted: false,

  loadSettings: async () => {
    const settings = await db.settings.toCollection().first();
    if (settings) {
      set({
        difficulty: settings.difficulty,
        language: settings.language,
        theme: settings.theme,
        onboardingCompleted: settings.onboardingCompleted,
      });
    }
  },

  setDifficulty: async (difficulty) => {
    set({ difficulty });
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { difficulty });
  },

  setLanguage: async (language) => {
    set({ language });
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { language });
  },

  setTheme: async (theme) => {
    set({ theme });
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { theme });
  },

  completeOnboarding: async () => {
    set({ onboardingCompleted: true });
    const settings = await db.settings.toCollection().first();
    if (settings) await db.settings.update(settings.id, { onboardingCompleted: true });
  },
}));
