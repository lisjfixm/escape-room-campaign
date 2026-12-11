import React from 'react';
import { AchievementDef, getAchievementText } from '../game/achievements';
import { useI18n } from '../game/i18nContext';
import { MedalIcon } from './Icons';
import { CornerBrackets } from './UiOrnament';

interface AchievementToastProps {
  achievement: AchievementDef | null;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement }) => {
  const { lang: language } = useI18n();
  if (!achievement) return null;

  const text = getAchievementText(achievement, language);
  const kicker =
    language === 'en'
      ? 'ACHIEVEMENT UNLOCKED'
      : language === 'ja'
        ? '実績解除'
        : language === 'zh-Hans'
          ? '解锁成就勋章'
          : '解鎖成就勳章';

  const tierColor =
    achievement.tier === 'gold'
      ? 'text-[#f2cf7e]'
      : achievement.tier === 'silver'
        ? 'text-[#cfd8df]'
        : 'text-[#d9a273]';

  return (
    <div
      data-testid="achievement-toast"
      role="status"
      aria-live="polite"
      className="fixed top-14 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
    >
      <div className="relative archival-plate-brass px-4 py-2.5 flex items-center gap-3 shadow-[0_14px_36px_rgba(0,0,0,0.75)] max-w-[min(420px,calc(100vw-24px))]">
        <CornerBrackets size={7} color="#e6bf72" inset={2} />
        <div className={`shrink-0 ${tierColor}`}>
          <MedalIcon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <div className="font-mono-tabular text-[10px] tracking-[0.2em] text-[#d8b166]">
            {kicker}
          </div>
          <div className="font-display-serif text-sm font-semibold text-[#faf3e2] truncate">
            {text.title}
          </div>
          <div className="text-[11px] text-[#cfc8b8] truncate">{text.description}</div>
        </div>
      </div>
    </div>
  );
};
