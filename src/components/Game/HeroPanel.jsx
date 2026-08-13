import { useTranslation } from 'react-i18next';
import { heroStats } from '../../game/heroStats';

export default function HeroPanel({ player, equippedItems }) {
  const { t } = useTranslation();
  const stats = heroStats(player.level, equippedItems);

  return (
    <div className="p-4 rounded-xl bg-gradient-to-l from-purple-500/10 to-amber-500/10 border border-purple-200 dark:border-purple-800">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center text-2xl shadow">
          🛡️
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
            {player.heroName || t('game.ui.hero')}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            {t('xp.level', { level: player.level })} · {t('game.ui.stage', { stage: player.stage })}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat icon="❤️" label={t('game.ui.hp')} value={stats.maxHp} />
        <Stat icon="⚔️" label={t('game.ui.atk')} value={stats.attack} />
        <Stat icon="🛡️" label={t('game.ui.def')} value={stats.defense} />
      </div>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="p-2 rounded-lg bg-white/60 dark:bg-gray-900/60">
      <p className="text-base">{icon}</p>
      <p className="text-sm font-bold text-gray-900 dark:text-gray-100 tabular-nums">{value}</p>
      <p className="text-[10px] text-gray-500">{label}</p>
    </div>
  );
}
