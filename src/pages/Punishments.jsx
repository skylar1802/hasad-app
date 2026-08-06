import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageLayout from '../components/Layout/PageLayout';
import PunishmentCard from '../components/Punishment/PunishmentCard';
import ExerciseTimer from '../components/Punishment/ExerciseTimer';
import TasbeehCounter from '../components/Punishment/TasbeehCounter';
import Modal from '../components/Common/Modal';
import Toast from '../components/Common/Toast';
import { usePunishmentStore } from '../stores/punishmentStore';
import { getRandomQuote } from '../utils/quotes';

export default function Punishments() {
  const { t } = useTranslation();
  const { pending, completed, loadPunishments, checkMissedTasks, completePunishment } = usePunishmentStore();
  const [activePunishment, setActivePunishment] = useState(null);
  const [toast, setToast] = useState('');
  const [tab, setTab] = useState('pending');

  useEffect(() => {
    checkMissedTasks().then(loadPunishments);
  }, [checkMissedTasks, loadPunishments]);

  const handleComplete = async () => {
    await completePunishment(activePunishment.id);
    setActivePunishment(null);
    setToast(getRandomQuote('punishmentDone'));
  };

  const list = tab === 'pending' ? pending : completed;

  return (
    <PageLayout title={t('punishments.title')}>
      <div className="flex gap-2 mb-4">
        {['pending', 'completed'].map((t2) => (
          <button key={t2} onClick={() => setTab(t2)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t2 ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
            }`}>
            {t(`punishments.${t2}`)} ({t2 === 'pending' ? pending.length : completed.length})
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map((p) => (
          <PunishmentCard key={p.id} punishment={p} onStart={setActivePunishment} />
        ))}
        {list.length === 0 && (
          <p className="text-center text-gray-400 py-12 text-sm">
            {tab === 'pending' ? t('punishments.noPending') : t('punishments.noCompleted')}
          </p>
        )}
      </div>

      <Modal open={!!activePunishment} onClose={() => setActivePunishment(null)} title={activePunishment?.description || ''}>
        {activePunishment?.type === 'adhkar' ? (
          <TasbeehCounter target={activePunishment.count} label={activePunishment.description} onComplete={handleComplete} />
        ) : (
          activePunishment && <ExerciseTimer punishment={activePunishment} onComplete={handleComplete} />
        )}
      </Modal>

      <Toast message={toast} onClose={() => setToast('')} />
    </PageLayout>
  );
}
