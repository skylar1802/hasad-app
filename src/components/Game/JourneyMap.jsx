import { useTranslation } from 'react-i18next';
import { CHAPTERS, isBossStage, FINAL_STAGE } from '../../game/journey';

export default function JourneyMap({ currentStage }) {
  const { t } = useTranslation();
  const endless = currentStage > FINAL_STAGE;

  return (
    <div className="flex flex-col gap-3">
      {endless && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/15 border border-amber-300 dark:border-amber-700 text-center">
          <p className="text-sm font-bold text-amber-700 dark:text-amber-300">⭐ {t('game.chapters.endless')}</p>
          <p className="text-[11px] text-gray-500 mt-1">{t('game.ui.stage', { stage: currentStage })}</p>
        </div>
      )}
      {CHAPTERS.map((chapter) => {
        const [start, end] = chapter.stages;
        const done = currentStage > end;
        const active = currentStage >= start && currentStage <= end;
        return (
          <div key={chapter.id}
            className={`p-3 rounded-xl border ${
              active
                ? 'bg-purple-50 dark:bg-purple-900/15 border-purple-300 dark:border-purple-700'
                : done
                  ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
                  : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 opacity-60'
            }`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-gray-900 dark:text-gray-100">
                {done ? '✅' : active ? '📍' : '🔒'} {t(`game.chapters.${chapter.key}`)}
              </p>
              <span className="text-[10px] text-gray-400 tabular-nums">{start}–{end}</span>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: end - start + 1 }, (_, i) => {
                const stage = start + i;
                const boss = isBossStage(stage);
                const cleared = currentStage > stage;
                const isCurrent = currentStage === stage;
                return (
                  <div key={stage}
                    className={`flex-1 h-2.5 rounded-full flex items-center justify-center ${
                      cleared
                        ? 'bg-green-500'
                        : isCurrent
                          ? 'bg-purple-500 animate-pulse'
                          : 'bg-gray-200 dark:bg-gray-700'
                    }`}>
                    {boss && <span className="text-[8px] leading-none">{cleared || isCurrent ? '👑' : ''}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
