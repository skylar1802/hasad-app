import { db } from './database';

const DEFAULT_CATEGORIES = [
  { name: 'رياضة', nameEn: 'Sports', icon: 'sports', color: '#4a7fb5', isDefault: true, buildingType: 'stadium' },
  { name: 'عبادات', nameEn: 'Worship', icon: 'worship', color: '#5c8a5c', isDefault: true, buildingType: 'mosque' },
  { name: 'دراسة', nameEn: 'Study', icon: 'study', color: '#7b68ae', isDefault: true, buildingType: 'university' },
  { name: 'عمل', nameEn: 'Work', icon: 'work', color: '#3d8b8b', isDefault: true, buildingType: 'office' },
  { name: 'صحة', nameEn: 'Health', icon: 'health', color: '#c75050', isDefault: true, buildingType: 'hospital' },
  { name: 'قراءة', nameEn: 'Reading', icon: 'reading', color: '#9b6b3d', isDefault: true, buildingType: 'library' },
  { name: 'تنظيم', nameEn: 'Organization', icon: 'organization', color: '#e0913d', isDefault: true, buildingType: 'office' },
  { name: 'إبداع', nameEn: 'Creativity', icon: 'creativity', color: '#c456a4', isDefault: true, buildingType: 'library' },
  { name: 'اجتماعي', nameEn: 'Social', icon: 'social', color: '#4aab7b', isDefault: true, buildingType: 'stadium' },
  { name: 'مالي', nameEn: 'Finance', icon: 'finance', color: '#6b8e23', isDefault: true, buildingType: 'office' },
];

const DEFAULT_SETTINGS = {
  difficulty: 'beginner',
  language: 'ar',
  theme: 'system',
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

  const settingsCount = await db.settings.count();
  if (settingsCount === 0) {
    await db.settings.add(DEFAULT_SETTINGS);
  }

  const castleCount = await db.castle.count();
  if (castleCount === 0) {
    await db.castle.add({ level: 1, progress: 0, overallCompletionRate: 0 });
  }
}
