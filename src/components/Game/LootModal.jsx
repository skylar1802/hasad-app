import { useTranslation } from 'react-i18next';
import Modal from '../Common/Modal';
import { RARITY_STYLES, itemName, itemStats } from './EquipmentSheet';
import { usePlayerStore } from '../../stores/playerStore';

export default function LootModal({ loot, open, onClose }) {
  const { t } = useTranslation();
  const equipItem = usePlayerStore((s) => s.equipItem);

  if (!loot) return null;

  return (
    <Modal open={open} onClose={onClose} title={t('game.ui.lootTitle')}>
      <div className="flex flex-col items-center gap-4 p-6 text-center">
        <div className="text-6xl">🎁</div>
        <div className={`px-6 py-4 rounded-xl border-2 ${RARITY_STYLES[loot.rarity]}`}>
          <p className="text-base font-bold">{itemName(loot, t)}</p>
          <p className="text-xs text-gray-500 mt-1 tabular-nums">{itemStats(loot)}</p>
        </div>
        {loot.autoEquipped ? (
          <>
            <p className="text-xs text-green-600 dark:text-green-400 font-bold">✅ {t('game.ui.autoEquipped')}</p>
            <button onClick={onClose}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors">
              {t('game.ui.great')}
            </button>
          </>
        ) : (
          <div className="flex gap-2 w-full">
            <button
              onClick={async () => { await equipItem(loot.id); onClose(); }}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors">
              {t('game.ui.equipNow')}
            </button>
            <button onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm">
              {t('game.ui.later')}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
