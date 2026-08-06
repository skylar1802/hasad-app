import { useTranslation } from 'react-i18next';

const STATUS_STYLES = {
  pending: 'border-s-red-500 bg-red-50 dark:bg-red-900/10',
  completed: 'border-s-green-500 bg-green-50 dark:bg-green-900/10',
};

export default function PunishmentCard({ punishment, onStart }) {
  const { t } = useTranslation();
  const isPending = punishment.status === 'pending';

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl border-s-4 ${STATUS_STYLES[punishment.status]}`}>
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{punishment.description}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {punishment.type === 'adhkar' ? `${punishment.count} ${t('punishments.times')}` : `${Math.round(punishment.durationSeconds / 60)} ${t('punishments.minutes')}`}
        </p>
      </div>
      {isPending && onStart && (
        <button onClick={() => onStart(punishment)}
          className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold">
          {t('punishments.start')}
        </button>
      )}
      {!isPending && <span className="text-green-500 text-lg">✓</span>}
    </div>
  );
}
