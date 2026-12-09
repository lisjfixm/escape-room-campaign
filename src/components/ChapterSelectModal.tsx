import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPAIGN_ROOMS,
  COLLECTIBLES_META,
} from '../game/campaignData';
import { getAllCampaignLevelSummary } from '../game/campaignState';
import { useI18n } from '../game/i18nContext';
import { GameState, LevelId, RoomId, SoundEffect } from '../game/types';
import { computeRovingTabIndex } from '../game/uiFocus';
import {
  ChaptersIcon,
  ChapterThemeEmblemSvg,
  CheckSealIcon,
  CloseIcon,
  CompassNeedleIcon,
  RelicIconSvg,
} from './Icons';
import { BrassRule, CornerBrackets, KeyCap, RelicSocketStrip } from './UiOrnament';
import { useModalFocusTrap } from './useModalFocusTrap';

interface ChapterSelectModalProps {
  state: GameState;
  initialLevel?: LevelId;
  onSelectChapter: (levelId: LevelId, roomId?: RoomId) => void;
  onClose: () => void;
  onPlayUiSfx?: (sfxId: SoundEffect) => void;
}

export const ChapterSelectModal: React.FC<ChapterSelectModalProps> = ({
  state,
  initialLevel,
  onSelectChapter,
  onClose,
  onPlayUiSfx,
}) => {
  const { t, levelText, roomText, collectibleText } = useI18n();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const summaries = useMemo(() => getAllCampaignLevelSummary(state), [state]);
  const currentRoomLevel = CAMPAIGN_ROOMS[state.currentRoom]?.levelId ?? 'L1';

  const [selectedLevelId, setSelectedLevelId] = useState<LevelId>(
    initialLevel ?? currentRoomLevel,
  );

  useEffect(() => {
    if (initialLevel) {
      setSelectedLevelId(initialLevel);
    }
  }, [initialLevel]);

  useModalFocusTrap(dialogRef, true, 'chapters');

  const selectedSummary =
    summaries.find((s) => s.id === selectedLevelId) ?? summaries[0];
  const locSelectedLevel = levelText(selectedSummary.id);
  const startRoomLoc = roomText(selectedSummary.startRoom);
  const startRoomSpec = CAMPAIGN_ROOMS[selectedSummary.startRoom];
  const chapterTheme = startRoomSpec.theme;
  const relicMeta = selectedSummary.collectibleId
    ? COLLECTIBLES_META[selectedSummary.collectibleId]
    : null;
  const locRelic = selectedSummary.collectibleId
    ? collectibleText(selectedSummary.collectibleId)
    : null;

  const handleSelectTab = (levelId: LevelId) => {
    setSelectedLevelId(levelId);
    onPlayUiSfx?.('paper');
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const mappedKey =
      e.key === 'ArrowDown'
        ? 'ArrowRight'
        : e.key === 'ArrowUp'
          ? 'ArrowLeft'
          : e.key;
    const nextIdx = computeRovingTabIndex(summaries.length, idx, mappedKey);
    if (nextIdx === null) return;
    e.preventDefault();
    const nextLevel = summaries[nextIdx];
    if (nextLevel) {
      handleSelectTab(nextLevel.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('chapters.dialogAria')}
        data-testid="chapter-select-modal"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl max-h-[90dvh] flex flex-col archival-plate-brass text-[#f0eadc] overflow-hidden focus:outline-none"
      >
        <CornerBrackets size={12} color="#d6b065" rivets inset={4} />

        {/* Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#3a362c] bg-[#121614]/92 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono-tabular text-[11px] text-[#d9b269] tracking-kicker">
              <ChaptersIcon className="w-4 h-4 shrink-0" />
              <span>{t('chapters.eyebrow')}</span>
            </div>
            <h2 className="font-display-emblem text-xl sm:text-2xl font-semibold text-[#faf4e6] mt-1">
              {t('chapters.title')}
            </h2>
            <p className="text-[11px] sm:text-xs text-[#b5afa0] mt-1 font-mono-tabular">
              {t('chapters.summaryStats', {
                visited: state.visitedRooms.length,
                cleared: state.clearedLevels.length,
                relics: state.collectibles.length,
              })}
            </p>
          </div>
          <button
            type="button"
            data-testid="chapter-select-close-btn"
            onClick={onClose}
            aria-label={t('modal.close')}
            className="min-h-[44px] min-w-[44px] px-3 archival-btn text-xs text-[#e6dfd0] flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <CloseIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline whitespace-nowrap">{t('modal.close')}</span>
            <span className="hidden sm:inline-flex">
              <KeyCap>ESC</KeyCap>
            </span>
          </button>
        </div>

        {/* Main 2-column archival dossier body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[290px_1fr] overflow-hidden">
          {/* Left Rail: 7-Chapter Index */}
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label={t('chapters.listAria')}
            className="border-b lg:border-b-0 lg:border-r border-[#333630] bg-[#101412]/80 overflow-x-auto lg:overflow-y-auto prison-scroll flex lg:flex-col divide-x lg:divide-x-0 lg:divide-y divide-[#252a26] shrink-0"
          >
            {summaries.map((lvl, idx) => {
              const locLvl = levelText(lvl.id);
              const isSelected = lvl.id === selectedSummary.id;
              const pct = Math.round((lvl.visitedCount / Math.max(1, lvl.totalRooms)) * 100);
              const isHidden = lvl.id === 'HIDDEN';

              return (
                <button
                  key={lvl.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`chapter-tab-${lvl.id}`}
                  data-testid={`chapter-tab-${lvl.id}`}
                  aria-selected={isSelected}
                  aria-controls={`chapter-panel-${lvl.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleSelectTab(lvl.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative text-left px-3.5 py-3 sm:px-4 sm:py-3.5 min-w-[172px] lg:min-w-0 min-h-[60px] transition-colors cursor-pointer flex flex-col gap-1.5 ${
                    isSelected
                      ? 'bg-[#21251f] text-[#faf3e3]'
                      : 'bg-transparent text-[#c8c2b4] hover:bg-[#181d1a]'
                  }`}
                >
                  {/* Active right/bottom brass indicator hairline */}
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-[2px] lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[2px] lg:h-auto bg-[#dfb466]"
                    />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono-tabular text-[11px] tracking-[0.16em] shrink-0 ${
                          isHidden
                            ? 'text-[#d9845c]'
                            : isSelected
                              ? 'text-[#e8c376]'
                              : 'text-[#a5926c]'
                        }`}
                      >
                        {lvl.roman}
                      </span>
                      <span className="font-display-serif text-sm font-semibold truncate">
                        {locLvl.shortName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {lvl.cleared && (
                        <CheckSealIcon className="w-3.5 h-3.5 text-[#87cfa1]" />
                      )}
                      <span className="font-mono-tabular text-[11px] text-[#aba596]">
                        {lvl.visitedCount}/{lvl.totalRooms}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#9b9689]">
                    <span className="truncate">
                      {lvl.isCurrent && state.phase !== 'title'
                        ? t('chapters.currentBadge')
                        : lvl.cleared
                          ? t('chapters.clearedBadge')
                          : t('chapters.roomsCount', { count: lvl.totalRooms })}
                    </span>
                    {lvl.outdoorCount > 0 && (
                      <span className="font-mono-tabular text-[10px] text-[#b8a57a] shrink-0 whitespace-nowrap">
                        {t('chapters.outdoorMarker')} {lvl.outdoorCount}
                      </span>
                    )}
                  </div>

                  {/* Subtle exploration hairline */}
                  <div
                    aria-hidden="true"
                    className="w-full h-[2px] bg-[#242a26] overflow-hidden mt-0.5"
                  >
                    <div
                      className="h-full bg-gradient-to-r from-[#8f6734] via-[#cfa153] to-[#f0ce84] transition-transform duration-300 origin-left"
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Pane: Selected Chapter Dossier & Room Jump Grid */}
          <div
            role="tabpanel"
            id={`chapter-panel-${selectedSummary.id}`}
            aria-labelledby={`chapter-tab-${selectedSummary.id}`}
            className="overflow-y-auto prison-scroll p-4 sm:p-6 flex flex-col gap-5"
          >
            {/* Dossier Header Card */}
            <div className="archival-well p-4 sm:p-5 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <ChapterThemeEmblemSvg
                    theme={chapterTheme}
                    className="w-16 h-11 sm:w-[76px] sm:h-[52px] shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-tabular text-[11px] text-[#deb66b] tracking-kicker">
                      <span>{t('chapters.chapterTag', { roman: selectedSummary.roman })}</span>
                      {selectedSummary.cleared && (
                        <>
                          <span aria-hidden="true" className="text-[#6d624d]">·</span>
                          <span className="text-[#8ad0a2] inline-flex items-center gap-1">
                            <CheckSealIcon className="w-3 h-3" />
                            <span>{t('chapters.clearedBadge')}</span>
                          </span>
                        </>
                      )}
                      {selectedSummary.isCurrent && state.phase !== 'title' && (
                        <>
                          <span aria-hidden="true" className="text-[#6d624d]">·</span>
                          <span className="text-[#f0d18c]">{t('chapters.currentBadge')}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display-emblem text-xl sm:text-2xl font-semibold text-[#faf4e6] mt-0.5">
                      {locSelectedLevel.name}
                    </h3>
                    <p className="text-xs sm:text-[13.5px] text-[#d5cfc1] mt-1 leading-relaxed">
                      {locSelectedLevel.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              {/* Unboxed chapter metadata row */}
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#c2bba9] border-t border-[#29302c] pt-3 font-mono-tabular">
                <span>{t('chapters.roomsCount', { count: selectedSummary.totalRooms })}</span>
                <span aria-hidden="true" className="text-[#69604d]">·</span>
                <span className={selectedSummary.outdoorCount > 0 ? 'text-[#dfc184]' : ''}>
                  {selectedSummary.outdoorCount > 0
                    ? t('chapters.outdoorCount', { count: selectedSummary.outdoorCount })
                    : t('chapters.indoorOnly')}
                </span>
                <span aria-hidden="true" className="text-[#69604d]">·</span>
                <span>
                  {t('chapters.exploredCount', {
                    visited: selectedSummary.visitedCount,
                    total: selectedSummary.totalRooms,
                  })}
                </span>
                <span aria-hidden="true" className="text-[#69604d]">·</span>
                <span
                  data-testid="chapter-clues-stat"
                  className={
                    selectedSummary.cluesFound > 0 ? 'text-[#e8c67e]' : ''
                  }
                >
                  {t('chapters.cluesCount', {
                    found: selectedSummary.cluesFound,
                    total: selectedSummary.totalClues,
                  })}
                </span>
              </div>

              {/* Relic Status Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#29302c] pt-3">
                <div className="flex items-center gap-2.5 min-w-0 text-xs">
                  {relicMeta && locRelic ? (
                    <>
                      <RelicIconSvg
                        shape={relicMeta.relicShape}
                        className={`w-5 h-5 shrink-0 ${
                          selectedSummary.hasCollectible ? '' : 'opacity-45 grayscale'
                        }`}
                      />
                      <span
                        className={
                          selectedSummary.hasCollectible
                            ? 'text-[#ebd08c]'
                            : 'text-[#aba597]'
                        }
                      >
                        {selectedSummary.hasCollectible
                          ? t('chapters.relicFoundLabel', { name: locRelic.name })
                          : t('chapters.relicMissingLabel')}
                      </span>
                    </>
                  ) : (
                    <>
                      <RelicSocketStrip foundCount={state.collectibles.length} />
                      <span className="text-[#e3c37f]">
                        {t('chapters.relicArchiveLabel', { count: state.collectibles.length })}
                      </span>
                    </>
                  )}
                </div>

                {/* Primary CTA: Enter Chapter Starting Point */}
                <button
                  type="button"
                  data-testid="chapter-enter-start-btn"
                  onClick={() => onSelectChapter(selectedSummary.id, selectedSummary.startRoom)}
                  className="relative px-5 py-2.5 min-h-[44px] archival-cta text-[#fbf5e8] text-sm font-medium tracking-cta cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 shrink-0"
                >
                  <CornerBrackets size={6} color="#f5d9a4" inset={2} />
                  <CompassNeedleIcon className="w-4 h-4 shrink-0" />
                  <span>{t('chapters.enterStartBtn', { room: startRoomLoc.name })}</span>
                </button>
              </div>
            </div>

            <BrassRule compact />

            {/* Chapter Rooms Direct Jump Grid */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display-serif text-sm font-semibold text-[#efe8d8] tracking-wide">
                  {t('chapters.roomsHeading')}
                </h4>
                <span className="text-[11px] text-[#a59f91]">{t('chapters.roomsHint')}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedSummary.roomIds.map((roomId, idx) => {
                  const spec = CAMPAIGN_ROOMS[roomId];
                  const locRoom = roomText(roomId);
                  const isStart = roomId === selectedSummary.startRoom;
                  const isCurrent = roomId === state.currentRoom && state.phase !== 'title';
                  const isVisited = state.visitedRooms.includes(roomId);

                  const tags: string[] = [];
                  if (isStart) tags.push(t('chapters.startMarker'));
                  if (spec.isOutdoor) tags.push(t('chapters.outdoorMarker'));
                  if (spec.isBranch) tags.push(t('chapters.branchMarker'));
                  if (isCurrent) tags.push(t('chapters.currentMarker'));
                  else if (isVisited) tags.push(t('chapters.visitedMarker'));

                  return (
                    <button
                      key={roomId}
                      type="button"
                      data-testid={`chapter-room-${roomId}`}
                      aria-label={t('chapters.enterRoomAria', {
                        level: locSelectedLevel.shortName,
                        room: locRoom.name,
                      })}
                      onClick={() => onSelectChapter(selectedSummary.id, roomId)}
                      className={`group text-left p-3.5 min-h-[68px] transition-colors cursor-pointer flex flex-col gap-1 ${
                        isCurrent
                          ? 'archival-btn-brass text-[#faf3e2]'
                          : 'archival-btn text-[#e6dfd0] hover:border-[#b49052]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-tabular text-[11px] text-[#cda762] shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-display-serif text-[13.5px] font-semibold text-[#f5efe2] truncate group-hover:text-[#fae8be] transition-colors">
                            {locRoom.name}
                          </span>
                        </div>
                        {spec.collectibleId && (
                          <RelicIconSvg
                            shape={COLLECTIBLES_META[spec.collectibleId].relicShape}
                            className={`w-4 h-4 shrink-0 ${
                              state.collectibles.includes(spec.collectibleId)
                                ? ''
                                : 'opacity-45 grayscale'
                            }`}
                          />
                        )}
                      </div>

                      <p className="text-[11.5px] text-[#bdb7a8] line-clamp-1">
                        {locRoom.role}
                      </p>

                      {tags.length > 0 && (
                        <div className="text-[10.5px] font-mono-tabular text-[#c8ad75] flex flex-wrap items-center gap-x-1.5 mt-0.5">
                          {tags.map((tag, ti) => (
                            <React.Fragment key={tag}>
                              {ti > 0 && <span aria-hidden="true" className="text-[#69604d]">·</span>}
                              <span>{tag}</span>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Hint */}
        <div className="px-4 py-2.5 sm:px-6 border-t border-[#2f332d] bg-[#101412]/90 text-[11px] text-[#9f998b] shrink-0">
          {t('chapters.footerHint')}
        </div>
      </div>
    </div>
  );
};
