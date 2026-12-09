import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/Layout/PageLayout';
import HeroPanel from '../components/Game/HeroPanel';
import JourneyMap from '../components/Game/JourneyMap';
import EquipmentSheet from '../components/Game/EquipmentSheet';
import XPBar from '../components/Game/XPBar';
import { usePlayerStore } from '../stores/playerStore';
import { useTodayHabits } from '../hooks/useTodayHabits';
import { useBattleUnlock, UNLOCK_THRESHOLD } from '../hooks/useBattleUnlock';

const SECTIONS = ['map', 'equipment'];

export default function Journey() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [section, setSection] = useState('map');
  const { player, items, loadPlayer } = usePlayerStore();
  const { completionRate, todayHabits, doneCount } = useTodayHabits();
  const { unlocked, foughtToday, canBattle, wonToday } = useBattleUnlock(completionRate, todayHabits.length);

  useEffect(() => { loadPlayer(); }, [loadPlayer]);

  if (!player) return null;

  const equippedItems = items.filter((i) => i.equippedSlot);

  return (
    <PageLayout title={t('nav.journey')}>
      <div className="flex flex-col gap-4">
        <XPBar xp={player.xp} />
        <HeroPanel player={player} equippedItems={equippedItems} />

        <button
          onClick={() => canBattle && navigate('/journey/battle')}
          disabled={!canBattle}
          className={`py-4 rounded-xl font-bold text-sm transition-colors ${
            canBattle
              ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg'
              : 'bg-gray-100 dark:bg-gray-900 text-gray-400 cursor-not-allowed'
          }`}>
          {canBattle
            ? `⚔️ ${t('game.ui.startBattle')}`
            : foughtToday && unlocked
              ? (wonToday ? `✅ ${t('home.battleDone')}` : `🌙 ${t('home.battleTomorrow')}`)
              : `🔒 ${t('game.ui.lockedHint', {
                  done: doneCount,
                  needed: Math.max(1, Math.ceil(todayHabits.length * UNLOCK_THRESHOLD)),
                })}`}
        </button>

        <div className="flex gap-2">
          {SECTIONS.map((s) => (
            <button key={s} onClick={() => setSection(s)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${
                section === s
                  ? 'bg-amber-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
              }`}>
              {t(`game.ui.${s}`)}
            </button>
          ))}
        </div>

        {section === 'map' && (
          <>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 text-center leading-relaxed px-2">
              {t('game.story.intro')}
            </p>
            <JourneyMap currentStage={player.stage} />
          </>
        )}
        {section === 'equipment' && <EquipmentSheet />}
      </div>
    </PageLayout>
  );
}
