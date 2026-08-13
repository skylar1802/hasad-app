import { useTranslation } from 'react-i18next';
import { usePlayerStore } from '../../stores/playerStore';
import { SLOTS } from '../../game/lootEngine';

export const RARITY_STYLES = {
  common: 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300',
  rare: 'border-sky-400 text-sky-600 dark:text-sky-300',
  epic: 'border-purple-400 text-purple-600 dark:text-purple-300',
  legendary: 'border-amber-400 text-amber-600 dark:text-amber-300',
};

const SLOT_ICONS = { weapon: '⚔️', armor: '🥋', helmet: '🪖', amulet: '📿' };

export function itemName(item, t) {
  return `${t(`game.items.${item.slot}`)} ${t(`game.items.rarities.${item.rarity}`)}`;
}

export function itemStats(item) {
  return [
    item.atk ? `⚔️${item.atk}` : null,
    item.def ? `🛡️${item.def}` : null,
    item.hp ? `❤️${item.hp}` : null,
  ].filter(Boolean).join(' ');
}

export default function EquipmentSheet() {
  const { t } = useTranslation();
  const { items, equipItem, unequipItem } = usePlayerStore();

  if (items.length === 0) {
    return <p className="text-center text-gray-400 text-xs py-6">{t('game.ui.noItems')}</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {SLOTS.map((slot) => {
        const slotItems = items.filter((i) => i.slot === slot);
        if (slotItems.length === 0) return null;
        return (
          <div key={slot}>
            <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1.5">
              {SLOT_ICONS[slot]} {t(`game.items.${slot}`)}
            </p>
            <div className="flex flex-col gap-1.5">
              {slotItems.map((item) => (
                <div key={item.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 ${RARITY_STYLES[item.rarity]}`}>
                  <div>
                    <p className="text-xs font-bold">{itemName(item, t)}</p>
                    <p className="text-[10px] text-gray-500 tabular-nums">{itemStats(item)}</p>
                  </div>
                  <button
                    onClick={() => (item.equippedSlot ? unequipItem(item.id) : equipItem(item.id))}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                      item.equippedSlot
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                    }`}>
                    {item.equippedSlot ? t('game.ui.equipped') : t('game.ui.equip')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
