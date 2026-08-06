export const PUNISHMENT_DATA = {
  sports: [
    { type: 'exercise', name: 'سكوات', nameEn: 'Squats', base: { beginner: 10, intermediate: 20, advanced: 30 }, secondsPer: 3 },
    { type: 'exercise', name: 'ضغط', nameEn: 'Push-ups', base: { beginner: 8, intermediate: 15, advanced: 25 }, secondsPer: 3 },
    { type: 'exercise', name: 'بلانك', nameEn: 'Plank', base: { beginner: 20, intermediate: 40, advanced: 60 }, secondsPer: 1, isTime: true },
    { type: 'exercise', name: 'Lunges', nameEn: 'Lunges', base: { beginner: 8, intermediate: 16, advanced: 24 }, secondsPer: 4 },
    { type: 'exercise', name: 'Jumping Jacks', nameEn: 'Jumping Jacks', base: { beginner: 15, intermediate: 30, advanced: 50 }, secondsPer: 2 },
    { type: 'exercise', name: 'Burpees', nameEn: 'Burpees', base: { beginner: 5, intermediate: 10, advanced: 15 }, secondsPer: 5 },
    { type: 'exercise', name: 'Mountain Climbers', nameEn: 'Mountain Climbers', base: { beginner: 10, intermediate: 20, advanced: 30 }, secondsPer: 2 },
    { type: 'exercise', name: 'High Knees', nameEn: 'High Knees', base: { beginner: 15, intermediate: 30, advanced: 50 }, secondsPer: 1.5 },
    { type: 'exercise', name: 'Wall Sit', nameEn: 'Wall Sit', base: { beginner: 20, intermediate: 40, advanced: 60 }, secondsPer: 1, isTime: true },
    { type: 'exercise', name: 'Sit-ups', nameEn: 'Sit-ups', base: { beginner: 10, intermediate: 20, advanced: 30 }, secondsPer: 3 },
    { type: 'exercise', name: 'Crunches', nameEn: 'Crunches', base: { beginner: 12, intermediate: 25, advanced: 40 }, secondsPer: 2.5 },
    { type: 'exercise', name: 'Superman', nameEn: 'Superman', base: { beginner: 8, intermediate: 15, advanced: 25 }, secondsPer: 3 },
    { type: 'exercise', name: 'جري في المكان', nameEn: 'Jog in Place', base: { beginner: 30, intermediate: 60, advanced: 90 }, secondsPer: 1, isTime: true },
    { type: 'exercise', name: 'قفز الحبل', nameEn: 'Jump Rope', base: { beginner: 20, intermediate: 40, advanced: 60 }, secondsPer: 1, isTime: true },
    { type: 'exercise', name: 'تمدّد', nameEn: 'Stretching', base: { beginner: 60, intermediate: 90, advanced: 120 }, secondsPer: 1, isTime: true },
    { type: 'exercise', name: 'عقلة', nameEn: 'Pull-ups', base: { beginner: 3, intermediate: 7, advanced: 12 }, secondsPer: 5 },
  ],
  reading: [
    { type: 'reading', name: 'قراءة 5 صفحات', nameEn: 'Read 5 pages', base: { beginner: 300, intermediate: 300, advanced: 300 }, isTime: true },
    { type: 'reading', name: 'قراءة 10 صفحات', nameEn: 'Read 10 pages', base: { beginner: 600, intermediate: 600, advanced: 600 }, isTime: true },
    { type: 'reading', name: 'قراءة 15 صفحة', nameEn: 'Read 15 pages', base: { beginner: 900, intermediate: 900, advanced: 900 }, isTime: true },
  ],
  worship: [
    { type: 'adhkar', name: 'استغفار 33 مرة', nameEn: 'Istighfar 33 times', base: { beginner: 33, intermediate: 33, advanced: 33 }, count: true },
    { type: 'adhkar', name: 'تسبيح 33 مرة', nameEn: 'Tasbeeh 33 times', base: { beginner: 33, intermediate: 33, advanced: 33 }, count: true },
    { type: 'adhkar', name: 'سبحان الله وبحمده 50 مرة', nameEn: 'SubhanAllah 50 times', base: { beginner: 50, intermediate: 50, advanced: 50 }, count: true },
    { type: 'reading', name: 'قراءة صفحة من القرآن', nameEn: 'Read a page of Quran', base: { beginner: 300, intermediate: 300, advanced: 300 }, isTime: true },
  ],
  health: [
    { type: 'exercise', name: 'مشي 5 دقائق', nameEn: 'Walk 5 min', base: { beginner: 300, intermediate: 300, advanced: 300 }, isTime: true },
    { type: 'exercise', name: 'مشي 10 دقائق', nameEn: 'Walk 10 min', base: { beginner: 600, intermediate: 600, advanced: 600 }, isTime: true },
    { type: 'reading', name: 'شرب 3 أكواب ماء', nameEn: 'Drink 3 glasses of water', base: { beginner: 180, intermediate: 180, advanced: 180 }, isTime: true },
  ],
  study: [
    { type: 'reading', name: 'مراجعة ملاحظات 10 دقائق', nameEn: 'Review notes 10 min', base: { beginner: 600, intermediate: 600, advanced: 600 }, isTime: true },
    { type: 'reading', name: 'تنظيم ملفات 5 دقائق', nameEn: 'Organize files 5 min', base: { beginner: 300, intermediate: 300, advanced: 300 }, isTime: true },
  ],
  work: [
    { type: 'reading', name: 'مراجعة ملاحظات 10 دقائق', nameEn: 'Review notes 10 min', base: { beginner: 600, intermediate: 600, advanced: 600 }, isTime: true },
    { type: 'reading', name: 'تنظيم ملفات 5 دقائق', nameEn: 'Organize files 5 min', base: { beginner: 300, intermediate: 300, advanced: 300 }, isTime: true },
  ],
};

export const CATEGORY_TO_PUNISHMENT_KEY = {
  stadium: 'sports',
  mosque: 'worship',
  university: 'study',
  office: 'work',
  hospital: 'health',
  library: 'reading',
};
