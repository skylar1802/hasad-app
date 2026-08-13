import { db } from './database';
import { EXERCISE_LIBRARY } from '../data/exerciseLibrary';

const DEFAULT_CATEGORIES = [
  { name: 'رياضة', nameEn: 'Sports', icon: 'sports', color: '#4a7fb5', isDefault: true },
  { name: 'عبادات', nameEn: 'Worship', icon: 'worship', color: '#5c8a5c', isDefault: true },
  { name: 'دراسة', nameEn: 'Study', icon: 'study', color: '#7b68ae', isDefault: true },
  { name: 'عمل', nameEn: 'Work', icon: 'work', color: '#3d8b8b', isDefault: true },
  { name: 'صحة', nameEn: 'Health', icon: 'health', color: '#c75050', isDefault: true },
  { name: 'قراءة', nameEn: 'Reading', icon: 'reading', color: '#9b6b3d', isDefault: true },
  { name: 'تنظيم', nameEn: 'Organization', icon: 'organization', color: '#e0913d', isDefault: true },
  { name: 'إبداع', nameEn: 'Creativity', icon: 'creativity', color: '#c456a4', isDefault: true },
  { name: 'اجتماعي', nameEn: 'Social', icon: 'social', color: '#4aab7b', isDefault: true },
  { name: 'مالي', nameEn: 'Finance', icon: 'finance', color: '#6b8e23', isDefault: true },
];

const DEFAULT_SETTINGS = {
  language: 'ar',
  theme: 'system',
  waterGoal: 8,
  onboardingCompleted: false,
};

export async function seedDatabase() {
  const existing = await db.categories.toArray();
  const seen = new Set();
  const keepIds = new Map();

  for (const cat of existing) {
    if (seen.has(cat.icon)) {
      await db.categories.delete(cat.id);
    } else {
      seen.add(cat.icon);
      keepIds.set(cat.icon, cat.id);
    }
  }

  for (const def of DEFAULT_CATEGORIES) {
    if (!keepIds.has(def.icon)) {
      await db.categories.add(def);
    }
  }

  const settings = await db.settings.toCollection().first();
  if (!settings) {
    await db.settings.add(DEFAULT_SETTINGS);
  } else if (settings.waterGoal == null) {
    await db.settings.update(settings.id, { waterGoal: 8 });
  }

  const playerCount = await db.player.count();
  if (playerCount === 0) {
    await db.player.add({ xp: 0, level: 1, stage: 1, heroName: '' });
  }

  const exerciseCount = await db.exercises.count();
  if (exerciseCount === 0) {
    await db.exercises.bulkAdd(
      EXERCISE_LIBRARY.map((e) => ({ ...e, isCustom: false }))
    );
  }
}
