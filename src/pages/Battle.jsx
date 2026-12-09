import { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/Layout/PageLayout';
import LootModal from '../components/Game/LootModal';
import LevelUpModal from '../components/Game/LevelUpModal';
import { usePlayerStore } from '../stores/playerStore';
import { applyAction } from '../game/battleEngine';

export default function Battle() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { startBattle, resolveBattle } = usePlayerStore();
  const [battle, setBattle] = useState(null);
  const [log, setLog] = useState([]);
  const [outcome, setOutcome] = useState(null);
  const [lootOpen, setLootOpen] = useState(false);
  const [levelUp, setLevelUp] = useState(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    startBattle().then((state) => {
      if (!state) {
        navigate('/journey', { replace: true });
        return;
      }
      setBattle(state);
      setLog(state.log);
    });
  }, [startBattle, navigate]);

  const retry = async () => {
    const state = await startBattle();
    if (!state) return;
    setOutcome(null);
    setBattle(state);
    setLog(state.log);
  };

  const act = async (action) => {
    if (!battle || battle.status !== 'active') return;
    const next = applyAction(battle, action);
    setBattle(next);
    setLog((prev) => [...next.log, ...prev].slice(0, 12));

    if (next.status !== 'active') {
      const result = await resolveBattle(next);
      setOutcome(result);
      if (result?.xpResult?.leveledUp) setLevelUp(result.xpResult.newLevel);
      if (result?.won && result.loot) setLootOpen(true);
    }
  };

  if (!battle) return <PageLayout title={t('game.ui.battle')} />;

  const { hero, enemy } = battle;
  const enemyName = enemy.isBoss ? t(`game.bosses.${enemy.nameKey}`) : t(`game.enemies.${enemy.nameKey}`);
  const skillReady = hero.skillCooldown === 0;

  return (
    <PageLayout title={t('game.ui.battle')}>
      <div className="flex flex-col gap-4">
        {(battle.inspired || battle.pumped) && battle.status === 'active' && (
          <div className="flex flex-col gap-1.5">
            {battle.inspired && (
              <p className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-700 dark:text-amber-300 text-center">
                {t('game.story.inspired')}
              </p>
            )}
            {battle.pumped && (
              <p className="p-2.5 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-[11px] text-green-700 dark:text-green-300 text-center">
                {t('game.story.pumped')}
              </p>
            )}
          </div>
        )}

        {/* Enemy */}
        <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {enemy.isBoss ? '👑' : '👹'} {enemyName}
            </p>
            {enemy.telegraphing && (
              <span className="text-[10px] font-bold text-red-500 animate-pulse">⚠️ {t('game.battle.telegraph')}</span>
            )}
          </div>
          <HpBar current={enemy.hp} max={enemy.maxHp} color="bg-red-500" />
        </div>

        {/* Hero */}
        <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/15 border border-purple-200 dark:border-purple-800">
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-2">🛡️ {t('game.ui.hero')}</p>
          <HpBar current={hero.hp} max={hero.maxHp} color="bg-green-500" />
        </div>

        {/* Actions */}
        {battle.status === 'active' ? (
          <div className="grid grid-cols-3 gap-2">
            <ActionButton onClick={() => act('attack')} icon="⚔️" label={t('game.ui.attack')} />
            <ActionButton onClick={() => act('defend')} icon="🛡️" label={t('game.ui.defend')} />
            <ActionButton onClick={() => act('skill')} icon="🌾" disabled={!skillReady}
              label={skillReady ? t('game.ui.skill') : t('game.ui.skillCooldown', { turns: hero.skillCooldown })} />
          </div>
        ) : (
          <div className={`p-4 rounded-xl text-center ${
            battle.status === 'won'
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-700'
              : 'bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700'
          }`}>
            <p className="text-3xl mb-2">{battle.status === 'won' ? '🏆' : '💀'}</p>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
              {battle.status === 'won'
                ? enemy.isFinal ? t('game.story.finale') : t('game.story.victory')
                : outcome?.canRetry ? t('game.story.defeatRetry') : t('game.story.defeat')}
            </p>
            {outcome?.xpResult && (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-bold">+{outcome.xpResult.amount} XP</p>
            )}
            <div className="flex gap-2 justify-center mt-3">
              {outcome?.canRetry && (
                <button onClick={retry}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors">
                  🔁 {t('game.ui.retry')}
                </button>
              )}
              <button onClick={() => navigate('/journey')}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors">
                {t('game.ui.backToJourney')}
              </button>
            </div>
          </div>
        )}

        {/* Battle log */}
        <div className="flex flex-col gap-1">
          {log.map((entry, i) => (
            <p key={i} className={`text-[11px] px-2 ${i === 0 ? 'text-gray-700 dark:text-gray-200 font-medium' : 'text-gray-400'}`}>
              {formatLogEntry(entry, t, enemyName)}
            </p>
          ))}
        </div>
      </div>

      <LootModal loot={outcome?.loot} open={lootOpen} onClose={() => setLootOpen(false)} />
      <LevelUpModal level={levelUp} open={levelUp != null} onClose={() => setLevelUp(null)} />
    </PageLayout>
  );
}

function formatLogEntry(entry, t, enemyName) {
  const crit = entry.crit ? ` ${t('game.battle.crit')}` : '';
  switch (entry.type) {
    case 'playerAttack': return t('game.battle.playerAttack', { dmg: entry.dmg }) + crit;
    case 'playerSkill': return t('game.battle.playerSkill', { dmg: entry.dmg }) + crit;
    case 'playerDefend': return t('game.battle.playerDefend', { heal: entry.heal });
    case 'enemyAttack': return t('game.battle.enemyAttack', { name: enemyName, dmg: entry.dmg }) + crit;
    case 'enemyHeavy': return t('game.battle.enemyHeavy', { name: enemyName, dmg: entry.dmg }) + crit;
    case 'enemyTelegraph': return t('game.battle.enemyTelegraph', { name: enemyName });
    case 'enemyDefend': return t('game.battle.enemyDefend', { name: enemyName });
    case 'inspired': return t('game.story.inspired');
    case 'pumped': return t('game.story.pumped');
    case 'victory': return t('game.story.victory');
    case 'defeat': return t('game.story.defeat');
    default: return '';
  }
}

function HpBar({ current, max, color }) {
  return (
    <div>
      <div className="h-3 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-300`}
          style={{ width: `${Math.max(0, (current / max) * 100)}%` }} />
      </div>
      <p className="text-[10px] text-gray-500 mt-0.5 tabular-nums text-end">{current} / {max}</p>
    </div>
  );
}

function ActionButton({ onClick, icon, label, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`py-3 rounded-xl text-xs font-bold flex flex-col items-center gap-1 transition-colors ${
        disabled
          ? 'bg-gray-100 dark:bg-gray-900 text-gray-400'
          : 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 hover:bg-gray-700 dark:hover:bg-white'
      }`}>
      <span className="text-lg">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
