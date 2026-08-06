import { useTranslation } from 'react-i18next';

const BADGE_ICONS = { bronze: '🥉', silver: '🥈', gold: '🥇', diamond: '💎' };
const BADGE_LABELS = { bronze: 'spark', silver: 'launch', gold: 'steady', diamond: 'habit' };

export default function BadgeGrid({ badges }) {
  const { t } = useTranslation();

  if (badges.length === 0) {
    return <p className="text-center text-gray-400 text-sm py-6">لا توجد أوسمة بعد — استمر!</p>;
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {badges.map((b) => (
        <div key={b.id} className="flex flex-col items-center gap-1 p-3 bg-white dark:bg-gray-900 rounded-xl shadow-sm">
          <span className="text-3xl">{BADGE_ICONS[b.type] || '🏅'}</span>
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
            {t(`milestones.${BADGE_LABELS[b.type]}`) || b.name}
          </span>
        </div>
      ))}
    </div>
  );
}
