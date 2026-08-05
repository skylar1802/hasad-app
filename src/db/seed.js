import { db } from './database';

const DEFAULT_CATEGORIES = [
  { name: 'رياضة', nameEn: 'Sports', icon: 'sports', color: '#4a7fb5', isDefault: true, buildingType: 'stadium' },
  { name: 'عبادات', nameEn: 'Worship', icon: 'worship', color: '#5c8a5c', isDefault: true, buildingType: 'mosque' },
  { name: 'دراسة', nameEn: 'Study', icon: 'study', color: '#7b68ae', isDefault: true, buildingType: 'university' },
  { name: 'عمل', nameEn: 'Work', icon: 'work', color: '#3d8b8b', isDefault: true, buildingType: 'office' },
  { name: 'صحة', nameEn: 'Health', icon: 'health', color: '#c75050', isDefault: true, buildingType: 'hospital' },
  { name: 'قراءة', nameEn: 'Reading', icon: 'reading', color: '#9b6b3d', isDefault: true, buildingType: 'library' },
];

const DEFAULT_SETTINGS = {
  difficulty: 'beginner',
  language: 'ar',
  theme: 'system',
  onboardingCompleted: false,
};

export async function seedDatabase() {
  const categoryCount = await db.categories.count();
  if (categoryCount === 0) {
    await db.categories.bulkAdd(DEFAULT_CATEGORIES);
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
