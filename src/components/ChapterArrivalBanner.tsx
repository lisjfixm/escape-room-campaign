import React from 'react';
import { CAMPAIGN_ROOMS, getLevelMeta } from '../game/campaignData';
import { ChapterArrivalSpec } from '../game/chapterArrival';
import { useI18n } from '../game/i18nContext';
import { ChapterThemeEmblemSvg } from './Icons';
import { BrassRule, CornerBrackets } from './UiOrnament';

interface ChapterArrivalBannerProps {
  arrival: ChapterArrivalSpec;
  exiting: boolean;
}

/**
 * Non-blocking 1984 engraved archival plate announcing arrival into a new chapter.
 * Positioned safely in the upper-center viewport lane away from HUD bars and crosshair.
 */
export const ChapterArrivalBanner: React.FC<ChapterArrivalBannerProps> = ({
  arrival,
  exiting,
}) => {
  const { t, levelText } = useI18n();
  const meta = getLevelMeta(arrival.levelId);
  const loc = levelText(arrival.levelId);
  const theme = CAMPAIGN_ROOMS[meta.startRoom]?.theme ?? 'prison';

  return (
    <div
      data-testid="chapter-arrival-banner"
      data-level={arrival.levelId}
      aria-live="polite"
      aria-atomic="true"
      className={`pointer-events-none fixed inset-x-0 top-[16.5%] sm:top-[14%] z-20 flex justify-center px-4 transition-all ${
        exiting ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'
      }`}
      style={{ transitionDuration: `${arrival.fadeMs}ms` }}
    >
      <div className="relative max-w-md w-full archival-plate-brass px-5 py-3.5 sm:px-7 sm:py-4 text-center">
        <CornerBrackets size={9} color="#d9b265" rivets inset={3} />
        <div className="flex items-center justify-center gap-3">
          <ChapterThemeEmblemSvg
            theme={theme}
            className="w-12 h-8 sm:w-14 sm:h-9 shrink-0 opacity-95"
          />
          <div className="text-left min-w-0">
            <div className="font-mono-tabular text-[10px] sm:text-[11px] text-[#deb66b] tracking-[0.22em] uppercase">
              {t('chapters.arrivalEyebrow', { roman: arrival.roman })}
            </div>
            <div className="font-display-emblem text-lg sm:text-xl font-semibold text-[#fbf5e8] tracking-wide truncate mt-0.5">
              {loc.name}
            </div>
          </div>
        </div>
        <BrassRule compact className="my-2 max-w-[220px] mx-auto" />
        <p className="text-[11.5px] sm:text-xs text-[#cec7b8] truncate">
          {loc.subtitle}
        </p>
      </div>
    </div>
  );
};
