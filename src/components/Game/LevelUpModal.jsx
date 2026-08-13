import { useTranslation } from 'react-i18next';
import Modal from '../Common/Modal';

export default function LevelUpModal({ level, open, onClose }) {
  const { t } = useTranslation();

  return (
    <Modal open={open} onClose={onClose} title={t('xp.levelUpTitle')}>
      <div className="flex flex-col items-center gap-4 p-6 text-center">
        <div className="text-6xl animate-bounce">🎉</div>
        <div className="w-20 h-20 rounded-full bg-amber-500 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
          {level}
        </div>
        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {t('xp.levelUp', { level })}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t('xp.levelUpDesc')}</p>
        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors"
        >
          {t('xp.continue')}
        </button>
      </div>
    </Modal>
  );
}
