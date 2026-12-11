import React, { useEffect, useState } from 'react';
import { GameState, ItemId, LevelId, RoomId } from '../game/types';
import { ITEM_META } from '../game/catalog';
import {
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_ROOMS,
  getLevelMeta,
} from '../game/campaignData';
import { ProgressiveHintResult } from '../game/hintEngine';
import { UserSettings } from '../game/settings';
import { useI18n } from '../game/i18nContext';
import type { UiKey } from '../game/i18n';
import type { AutoPlaySpeed } from '../game/autoPlayPlanner';
import { EngineHoverInfo } from '../engine/PrisonEngine';
import {
  AutoPlayIcon,
  CampaignItemIconSvg,
  ChaptersIcon,
  CheckSealIcon,
  ChevronIcon,
  CommandIcon,
  CompassNeedleIcon,
  EscapementIcon,
  FlashlightIcon,
  HintIcon,
  ItemIconSvg,
  JournalIcon,
  MapIcon,
  MusicIcon,
  PauseIcon,
  PulseIcon,
  SoundIcon,
} from './Icons';
import { CornerBrackets, RelicSocketStrip } from './UiOrnament';
import { MobileControls, useIsMobileControlMode } from './MobileControls';
import { CompassTape } from './CompassTape';

interface GameHudProps {
  state: GameState;
  hoverTarget: EngineHoverInfo | null;
  headingDeg: number;
  settings: UserSettings;
  activeHint: ProgressiveHintResult | null;
  dangerInfo: { inDanger: boolean; label: string; ratio: number };
  dockCollapsed: boolean;
  onToggleDock: () => void;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
  onRequestHint: () => void;
  onDismissHint: () => void;
  onToggleFlashlight: () => void;
  onOpenChapterSelect: (initialLevel?: LevelId) => void;
  onOpenNotebook: (tab?: 'map' | 'clues' | 'collectibles' | 'audit' | 'achievements') => void;
  posture?: {
    crouching: boolean;
    sprinting: boolean;
    zooming: boolean;
    stamina: number;
    exhausted: boolean;
  };
  pulseStatus?: {
    active: boolean;
    cooldownRemaining: number;
    cooldownTotal: number;
  };
  roomRemainingSecrets?: number;
  onTriggerPulse?: () => void;
  onOpenCommandPalette?: () => void;
  uvModeActive?: boolean;
  telemetry?: { fps: number; drawCalls: number; triangles: number } | null;
  splitBadge?: { levelId: string; elapsedLabel: string; rank: string } | null;
  onPause: () => void;
  onSelectItem: (itemId: ItemId | null) => void;
  onSelectCampaignItem: (itemId: string | null) => void;
  onCombineItems: (a: ItemId, b: ItemId) => void;
  onJumpRoom: (roomId: RoomId) => void;
  onLeaveCloset: () => void;
  onVirtualMove: (forward: number, strafe: number) => void;
  onInteractCenter: () => void;
  onInspectCenter: () => void;
  isInspecting: boolean;
  autoPlayEnabled: boolean;
  autoPlaySpeed: AutoPlaySpeed;
  autoPlayCollectRelics: boolean;
  autoPlayStepKey: string | null;
  onToggleAutoPlay: () => void;
  onChangeAutoPlaySpeed: (speed: AutoPlaySpeed) => void;
  onToggleAutoPlayRelics: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  state,
  hoverTarget,
  headingDeg,
  settings,
  activeHint,
  dangerInfo,
  dockCollapsed,
  onToggleDock,
  onToggleBgm,
  onToggleSfx,
  onRequestHint,
  onDismissHint,
  onToggleFlashlight,
  onOpenChapterSelect,
  onOpenNotebook,
  onPause,
  onSelectItem,
  onSelectCampaignItem,
  onCombineItems,
  onJumpRoom,
  onLeaveCloset,
  onVirtualMove,
  onInteractCenter,
  onInspectCenter,
  isInspecting,
  autoPlayEnabled,
  autoPlaySpeed,
  autoPlayCollectRelics,
  autoPlayStepKey,
  onToggleAutoPlay,
  onChangeAutoPlaySpeed,
  onToggleAutoPlayRelics,
  posture,
  pulseStatus,
  roomRemainingSecrets,
  onTriggerPulse,
  onOpenCommandPalette,
  uvModeActive = false,
  telemetry = null,
  splitBadge = null,
}) => {
  const { t, lang: language, levelText, roomText, itemText, campaignItemText, objectiveText, localizeText } =
    useI18n();
  const [combineMode, setCombineMode] = useState(false);

  // Subtle bug fix: clear combineMode whenever room or selected item changes
  useEffect(() => {
    setCombineMode(false);
  }, [state.currentRoom, state.selectedItem]);
  const [objectiveCollapsedMobile, setObjectiveCollapsedMobile] = useState(false);
  const isMobileMode = useIsMobileControlMode();
  const roomSpec = CAMPAIGN_ROOMS[state.currentRoom];
  const levelMeta = getLevelMeta(roomSpec.levelId);
  const locLevel = levelText(roomSpec.levelId);
  const locRoom = roomText(state.currentRoom);
  const objective = objectiveText(state);
  const hasFlashlight = state.inventory.includes('flashlight');
  const totalCluesFound = state.discoveredClues.length + state.campaignClues.length;
  const totalItems = state.inventory.length + state.campaignItems.length;
  const chapterProgressPct = Math.min(
    100,
    Math.round((roomSpec.indexInLevel / Math.max(1, levelMeta.roomIds.length)) * 100),
  );

  if (isInspecting) return null;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleInventoryClick = (itemId: ItemId) => {
    if (combineMode && state.selectedItem && state.selectedItem !== itemId) {
      onCombineItems(state.selectedItem, itemId);
      setCombineMode(false);
      return;
    }
    if (state.selectedItem === itemId) {
      onSelectItem(null);
      setCombineMode(false);
    } else {
      onSelectCampaignItem(null);
      onSelectItem(itemId);
    }
  };

  const handleCampaignItemClick = (itemId: string) => {
    setCombineMode(false);
    onSelectItem(null);
    onSelectCampaignItem(state.selectedCampaignItem === itemId ? null : itemId);
  };

  const selectedDescription = state.selectedItem
    ? itemText(state.selectedItem)
    : state.selectedCampaignItem && CAMPAIGN_ITEMS_META[state.selectedCampaignItem]
      ? campaignItemText(state.selectedCampaignItem)
      : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none">
      {/* Subtle Atmospheric Edge Framing Vignette (keeps >90% central playfield completely clear) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          boxShadow: 'inset 0 0 70px rgba(4, 6, 5, 0.42)',
        }}
      />

      {/* Peripheral Exposure Vignette when caught by patrol or watchtower spotlight */}
      {dangerInfo.inDanger && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-150"
          style={{
            boxShadow: `inset 0 0 ${Math.round(95 + dangerInfo.ratio * 120)}px rgba(182, 46, 32, ${0.38 + dangerInfo.ratio * 0.46})`,
          }}
        />
      )}

      {/* TOP-CENTER ENGRAVED BRASS COMPASS BEARING STRIP (desktop clear slot) */}
      <CompassTape bearingDeg={headingDeg} />
      {telemetry && (
        <div
          data-testid="hud-telemetry-strip"
          className="fixed top-14 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-[#0e1210]/85 border border-[#3a423d] font-mono-tabular text-[10px] text-[#9ec9ab] tracking-wide pointer-events-none hidden sm:flex items-center gap-2"
        >
          <span>{telemetry.fps} FPS</span>
          <span aria-hidden="true" className="text-[#4a544e]">·</span>
          <span>DC {telemetry.drawCalls}</span>
          <span aria-hidden="true" className="text-[#4a544e]">·</span>
          <span>{telemetry.triangles.toLocaleString()} tris</span>
        </div>
      )}

      {/* v1.3.0 Optional Compact Speedrun Split Pill (F4, off by default) */}
      {splitBadge && (
        <div
          data-testid="hud-split-timer"
          className="fixed bottom-16 right-3 z-20 pointer-events-none px-2.5 py-1 bg-[#0e1310]/85 border border-[#4a4232] font-mono-tabular text-[10px] text-[#e8d9b5] flex items-center gap-2"
        >
          <span className="text-[#e5be70] font-semibold">{splitBadge.levelId}</span>
          <span>{splitBadge.elapsedLabel}</span>
          <span className="px-1 bg-[#2a2216] border border-[#cfa358]/60 text-[#f3cf82] font-bold">
            {splitBadge.rank}
          </span>
        </div>
      )}

      {/* TOP-LEFT COMPACT ARCHIVAL FIELD DOSSIER PLATE */}
      <div className="fixed top-3 left-3 sm:top-4 sm:left-5 flex flex-col items-start gap-2 pointer-events-none">
        <div className="relative flex flex-col gap-1.5 max-w-[calc(100vw-220px)] sm:max-w-[540px] archival-plate px-3 py-2.5 sm:px-4 sm:py-3 pointer-events-auto">
          <CornerBrackets size={8} color="#b89254" inset={2} />

          <button
            type="button"
            tabIndex={-1}
            aria-expanded={!objectiveCollapsedMobile}
            aria-controls="hud-objective-panel"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              setObjectiveCollapsedMobile((v) => !v);
            }}
            aria-label={t('hud.toggleObjectiveAria')}
            className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#aba69a] min-w-0 text-left cursor-pointer sm:cursor-default"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0 overflow-hidden">
              <span className="font-mono-tabular text-[10px] sm:text-[11px] text-[#e0b269] shrink-0 whitespace-nowrap tracking-wide">
                {locLevel.shortName} {String(roomSpec.indexInLevel).padStart(2, '0')}/
                {String(levelMeta.roomIds.length).padStart(2, '0')}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#6e644f]">·</span>
              <span className="font-display-serif text-[13px] sm:text-[15px] font-semibold text-[#f4eee0] whitespace-nowrap truncate">
                {locRoom.name}
              </span>
              {roomRemainingSecrets !== undefined && (
                <span
                  data-testid="hud-room-clear-pip"
                  title={
                    roomRemainingSecrets === 0
                      ? language === 'en'
                        ? 'Room 100% Cleared'
                        : '本房線索與暗格已全數探索'
                      : language === 'en'
                        ? `${roomRemainingSecrets} secrets remaining in this room`
                        : `本房尚有 ${roomRemainingSecrets} 處未探索線索或暗格`
                  }
                  className={`hidden sm:inline-flex items-center gap-1 font-mono-tabular text-[10px] px-1.5 py-0.5 border shrink-0 ${
                    roomRemainingSecrets === 0
                      ? 'bg-[#1d3126] border-[#619978] text-[#9de0b5]'
                      : 'bg-[#1b1f1d] border-[#4b4434] text-[#d4b87e]'
                  }`}
                >
                  {roomRemainingSecrets === 0 ? (
                    <CheckSealIcon className="w-3 h-3" />
                  ) : (
                    <span>{roomRemainingSecrets}</span>
                  )}
                </span>
              )}
              {roomSpec.isBranch && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-[#6e644f]">·</span>
                  <span className="hidden sm:inline text-[11px] text-[#dfb56a] shrink-0 whitespace-nowrap">
                    {t('hud.branchTag')}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="hidden sm:inline text-[#6e644f]">·</span>
              <span className="font-mono-tabular text-[11px] text-[#b9b3a4] hidden sm:inline shrink-0 whitespace-nowrap">
                {formatTime(state.elapsedSeconds)}
              </span>
              <span aria-hidden="true" className="hidden md:inline text-[#6e644f]">·</span>
              <span className="hidden md:inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#e2c27e] shrink-0 whitespace-nowrap">
                <RelicSocketStrip foundCount={state.collectibles.length} />
                <span>{t('hud.collectiblesCount', { count: state.collectibles.length })}</span>
              </span>
            </div>
            <span className="sm:hidden text-[#b5a98d] shrink-0">
              <ChevronIcon up={!objectiveCollapsedMobile} />
            </span>
          </button>

          {/* Subtle Engraved Chapter Traversal Hairline Bar */}
          <div
            aria-hidden="true"
            className="w-full h-[2px] bg-[#242a27] overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#8f6635] via-[#cfa053] to-[#f0ce84] transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${chapterProgressPct / 100})` }}
            />
          </div>

          <div
            id="hud-objective-panel"
            className={`flex items-start gap-1.5 text-[11px] sm:text-xs text-[#dcd6c8] leading-snug ${
              objectiveCollapsedMobile ? 'hidden sm:flex' : ''
            }`}
          >
            <CompassNeedleIcon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span className="line-clamp-2 sm:line-clamp-none">{objective}</span>
          </div>
        </div>

        {autoPlayEnabled && (
          <div
            data-testid="hud-autoplay-banner"
            onPointerDown={(e) => e.stopPropagation()}
            className="relative max-w-[calc(100vw-24px)] sm:max-w-[490px] bg-gradient-to-b from-[#17261e]/96 to-[#101b15]/97 border border-[#5e9273] shadow-[inset_0_1px_0_rgba(176,236,196,0.16),0_12px_28px_rgba(0,0,0,0.58)] px-3 py-2 sm:px-3.5 sm:py-2.5 text-xs text-[#e4f2e8] pointer-events-auto flex flex-col gap-2"
          >
            <CornerBrackets size={7} color="#7dc498" inset={2} />
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <EscapementIcon className="w-4 h-4 text-[#84d1a0] animate-archival-spin shrink-0" />
                <span className="font-semibold text-[#d7efe0] tracking-kicker shrink-0">
                  {t('autoplay.bannerTitle')}
                </span>
                {autoPlayStepKey && (
                  <>
                    <span aria-hidden="true" className="text-[#698e77]">·</span>
                    <span className="text-[11px] text-[#c2dbc9] truncate">
                      {t(autoPlayStepKey as UiKey)}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                tabIndex={-1}
                data-testid="autoplay-stop-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleAutoPlay();
                }}
                className="px-2.5 py-1 min-h-[44px] sm:min-h-[26px] bg-[#45241e] hover:bg-[#5c3027] border border-[#b46858] text-[11px] text-[#f8e4df] cursor-pointer shrink-0 whitespace-nowrap transition-colors"
              >
                {t('autoplay.stopBtn')}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#294334]">
              <div
                className="inline-flex items-center border border-[#3a5244] divide-x divide-[#32463a]"
                role="group"
                aria-label={t('autoplay.speedAria')}
              >
                {([1, 2, 4] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    tabIndex={-1}
                    data-testid={`autoplay-speed-${spd}`}
                    aria-pressed={autoPlaySpeed === spd}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onChangeAutoPlaySpeed(spd);
                    }}
                    className={`min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[26px] px-2 font-mono-tabular text-[11px] cursor-pointer transition-colors ${
                      autoPlaySpeed === spd
                        ? 'bg-[#2c563e] text-[#f4fcf6]'
                        : 'bg-[#121c16] text-[#9fb8a8] hover:bg-[#1d2e24]'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                tabIndex={-1}
                data-testid="autoplay-route-toggle"
                aria-pressed={autoPlayCollectRelics}
                aria-label={t('autoplay.routeAria')}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleAutoPlayRelics();
                }}
                className="min-h-[44px] sm:min-h-[26px] px-2.5 bg-[#192b21] hover:bg-[#233c2e] border border-[#4d755e] text-[11px] text-[#d8eee0] cursor-pointer transition-colors whitespace-nowrap"
              >
                {autoPlayCollectRelics ? t('autoplay.routeRelics') : t('autoplay.routeMainline')}
              </button>
            </div>
          </div>
        )}

        {isMobileMode && state.lastMessage && (
          <div
            data-testid="hud-narrative-toast"
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="w-[min(460px,calc(100vw-24px))] px-3 py-1.5 archival-plate text-xs prose-archival text-[#ece5d5] text-center"
          >
            {localizeText(state.lastMessage)}
          </div>
        )}
      </div>

      {/* TOP-RIGHT MACHINED UTILITY INSTRUMENT RAIL */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-5 flex items-center gap-1.5 pointer-events-auto">
        <div className="relative flex items-center archival-plate divide-x divide-[#323834]">
          {hasFlashlight && (
            <button
              type="button"
              tabIndex={-1}
              aria-pressed={state.flashlightOn}
              aria-label={t('hud.flashlightAria')}
              title={t('hud.flashlightTitle')}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleFlashlight();
              }}
              className={`relative min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] px-2 flex items-center justify-center transition-colors cursor-pointer ${
                state.flashlightOn
                  ? 'bg-[#5c4524] text-[#faefd4]'
                  : 'text-[#cac5b8] hover:bg-[#222825] hover:text-[#f2ece0]'
              }`}
            >
              <FlashlightIcon />
              <span className="hidden lg:inline font-mono-tabular text-[9px] text-[#a59d8b] absolute bottom-0.5 right-1 leading-none">
                F
              </span>
              {state.flashlightOn && (
                <span aria-hidden="true" className="absolute inset-x-1.5 bottom-0 h-[2px] bg-[#e5bc68]" />
              )}
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-autoplay-btn"
            aria-pressed={autoPlayEnabled}
            aria-label={t('hud.autoPlayAria')}
            title={t('hud.autoPlayTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleAutoPlay();
            }}
            className={`relative min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] px-2.5 2xl:px-3 hidden sm:flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
              autoPlayEnabled
                ? 'bg-[#203c2c] text-[#eef9f1]'
                : 'text-[#d8d3c5] hover:bg-[#222825] hover:text-[#f4eee0]'
            }`}
          >
            <AutoPlayIcon active={autoPlayEnabled} className="w-4 h-4 text-[#8ad0a2]" />
            <span className="hidden md:inline">
              {autoPlayEnabled ? t('hud.autoPlayActive') : t('hud.autoPlayBtn')}
            </span>
            {autoPlayEnabled && (
              <span aria-hidden="true" className="absolute inset-x-1.5 bottom-0 h-[2px] bg-[#79c996]" />
            )}
          </button>

          {onTriggerPulse && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-pulse-btn"
              disabled={Boolean(pulseStatus && pulseStatus.cooldownRemaining > 0.1)}
              aria-label={language === 'en' ? 'Forensic Pulse (T)' : '3D 鑑識脈衝掃描 (T)'}
              title={language === 'en' ? 'Forensic Sonar Pulse (T)' : '啟動 3D 鑑識脈衝掃描 (T)'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.currentTarget.blur();
                onTriggerPulse();
              }}
              className={`relative min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] px-2 flex items-center justify-center transition-colors ${
                pulseStatus && pulseStatus.cooldownRemaining > 0.1
                  ? 'text-[#7e7a6f] cursor-not-allowed'
                  : 'text-[#e5be70] hover:bg-[#222825] hover:text-[#faf0d4] cursor-pointer'
              }`}
            >
              <PulseIcon className={`w-4 h-4 ${pulseStatus?.active ? 'animate-pulse' : ''}`} />
              <span className="hidden lg:inline font-mono-tabular text-[9px] text-[#a59d8b] absolute bottom-0.5 right-1 leading-none">
                {pulseStatus && pulseStatus.cooldownRemaining > 0.1
                  ? `${Math.ceil(pulseStatus.cooldownRemaining)}`
                  : 'T'}
              </span>
            </button>
          )}

          {onOpenCommandPalette && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="hud-command-btn"
              aria-label={language === 'en' ? 'Command Palette (Tab)' : '開啟快速指令面板 (Tab)'}
              title={language === 'en' ? 'Quick Command Palette (Tab)' : '快速指令面板 (Tab)'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenCommandPalette();
              }}
              className="relative min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] px-2 flex items-center justify-center text-[#d8d3c5] hover:bg-[#222825] hover:text-[#f4eee0] transition-colors cursor-pointer"
            >
              <CommandIcon className="w-4 h-4 text-[#c8ba9a]" />
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-hint-btn"
            aria-label={t('hud.hintAria')}
            title={t('hud.hintTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onRequestHint();
            }}
            className={`relative min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] px-2.5 2xl:px-3 hidden sm:flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer whitespace-nowrap ${
              activeHint
                ? 'bg-[#543f23] text-[#fbf1d9]'
                : 'text-[#d8d3c5] hover:bg-[#222825] hover:text-[#f4eee0]'
            }`}
          >
            <HintIcon className="w-4 h-4 text-[#dfb466]" />
            <span className="hidden md:inline">{t('hud.hintBtn')}</span>
            {activeHint && (
              <span aria-hidden="true" className="absolute inset-x-1.5 bottom-0 h-[2px] bg-[#e2b561]" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-chapters-btn"
            aria-label={t('hud.chapterSelectAria')}
            title={t('hud.chapterSelectTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenChapterSelect(roomSpec.levelId);
            }}
            className="relative min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] px-2.5 2xl:px-3 hidden sm:flex items-center justify-center gap-1.5 hover:bg-[#222825] text-[#e0dad0] text-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            <ChaptersIcon className="w-4 h-4 text-[#dfb466]" />
            <span className="hidden lg:inline">{t('title.chapterSelectBtn')}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-notebook-btn"
            aria-label={t('hud.notebookAria')}
            title={t('hud.notebookTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenNotebook('map');
            }}
            className="relative min-h-[44px] sm:min-h-[42px] px-2.5 2xl:px-3.5 flex items-center gap-1.5 hover:bg-[#222825] text-[#e0dad0] text-xs cursor-pointer transition-colors whitespace-nowrap"
          >
            <JournalIcon />
            <span className="hidden sm:inline">{t('hud.notebookBtn')}</span>
            <span className="font-mono-tabular text-[11px] text-[#e4bc70] bg-[#0e1210] border border-[#4c422f] px-1.5 py-0.5 leading-none">
              {totalCluesFound}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-pressed={settings.bgmEnabled}
            aria-label={settings.bgmEnabled ? t('title.bgmDisableAria') : t('title.bgmEnableAria')}
            title={settings.bgmEnabled ? t('hud.bgmOnTitle') : t('hud.bgmOffTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleBgm();
            }}
            className={`relative hidden sm:flex w-[42px] h-[42px] items-center justify-center cursor-pointer transition-colors hover:bg-[#222825] ${
              settings.bgmEnabled ? 'text-[#dbd5c8]' : 'text-[#7e7a6f]'
            }`}
          >
            <MusicIcon muted={!settings.bgmEnabled} />
            {settings.bgmEnabled && (
              <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-[2px] bg-[#b5904f]/80" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-pressed={settings.sfxEnabled}
            aria-label={settings.sfxEnabled ? t('title.sfxDisableAria') : t('title.sfxEnableAria')}
            title={settings.sfxEnabled ? t('hud.sfxOnTitle') : t('hud.sfxOffTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleSfx();
            }}
            className={`relative hidden sm:flex w-[42px] h-[42px] items-center justify-center cursor-pointer transition-colors hover:bg-[#222825] ${
              settings.sfxEnabled ? 'text-[#dbd5c8]' : 'text-[#7e7a6f]'
            }`}
          >
            <SoundIcon muted={!settings.sfxEnabled} />
            {settings.sfxEnabled && (
              <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-[2px] bg-[#b5904f]/80" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-pause-btn"
            aria-label={t('hud.pauseAria')}
            title={t('hud.pauseTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            className="min-w-[44px] min-h-[44px] sm:min-w-[42px] sm:min-h-[42px] flex items-center justify-center hover:bg-[#222825] text-[#e0dad0] cursor-pointer transition-colors"
          >
            <PauseIcon />
          </button>
        </div>
      </div>

      {/* PROGRESSIVE 3-TIER HINT ARCHIVAL TELEGRAM SLIP */}
      {activeHint && (
        <div
          data-testid="hud-hint-banner"
          role="status"
          aria-live="polite"
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed top-[72px] sm:top-[74px] right-3 sm:right-5 w-[min(370px,calc(100vw-24px))] archival-plate-brass p-3.5 text-[#f0e9da] pointer-events-auto z-20"
        >
          <CornerBrackets size={8} color="#d6ad63" inset={2} />
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="font-mono-tabular text-[#e5be72] tracking-kicker">
                {activeHint.tierLabel} ({activeHint.tier}/3)
              </span>
              <span aria-hidden="true" className="inline-flex items-center gap-1">
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`w-2.5 h-[3px] ${
                      step <= activeHint.tier ? 'bg-[#e5be72]' : 'bg-[#3c382c]'
                    }`}
                  />
                ))}
              </span>
            </div>
            <button
              type="button"
              tabIndex={-1}
              onClick={onDismissHint}
              className="min-h-[44px] sm:min-h-[28px] px-2.5 py-0.5 text-[#b5afa0] hover:text-[#f5efe0] cursor-pointer"
            >
              {t('hud.hintDismiss')}
            </button>
          </div>
          <p className="mt-2 text-xs text-[#e2dcd0] prose-archival">{activeHint.text}</p>
          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-[#423a29]">
            {activeHint.targetLabel ? (
              <span className="text-[11px] text-[#c7b690] truncate">
                {t('hud.hintFocus', { target: activeHint.targetLabel })}
              </span>
            ) : (
              <span />
            )}
            {activeHint.tier < 3 && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="hud-hint-next-btn"
                onClick={onRequestHint}
                className="px-3 py-1 min-h-[44px] sm:min-h-[32px] archival-btn-brass text-[11px] text-[#fbf2dc] cursor-pointer shrink-0"
              >
                {t('hud.hintNext', { tier: activeHint.tier + 1 })}
              </button>
            )}
          </div>
        </div>
      )}

      {/* EXACT SCREEN-CENTER PRECISION OPTICAL RETICLE + BRASS NAMEPLATE */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center">
        <svg
          viewBox="0 0 32 32"
          data-high-contrast={settings.highContrastReticle ? 'true' : 'false'}
          className={`transition-transform duration-150 ${
            hoverTarget ? 'w-8 h-8 scale-100' : 'w-6 h-6 scale-95'
          } ${
            settings.highContrastReticle
              ? 'drop-shadow-[0_0_4px_rgba(0,0,0,0.98)] drop-shadow-[0_0_8px_rgba(92,225,255,0.85)]'
              : ''
          }`}
          aria-hidden="true"
        >
          {settings.highContrastReticle && (
            <circle
              cx="16"
              cy="16"
              r={hoverTarget ? '11.5' : '8.5'}
              fill="none"
              stroke="#5ce1ff"
              strokeWidth="1.35"
              strokeDasharray={hoverTarget ? undefined : '2.5 2.5'}
            />
          )}
          {hoverTarget ? (
            <>
              {/* Expanded Brass Targeting Aperture Brackets */}
              <path d="M5 11 V5 H11" fill="none" stroke="#eac174" strokeWidth="1.4" />
              <path d="M21 5 H27 V11" fill="none" stroke="#eac174" strokeWidth="1.4" />
              <path d="M5 21 V27 H11" fill="none" stroke="#eac174" strokeWidth="1.4" />
              <path d="M21 27 H27 V21" fill="none" stroke="#eac174" strokeWidth="1.4" />
              <polygon
                points="16,12.2 19.8,16 16,19.8 12.2,16"
                fill="rgba(234, 193, 116, 0.16)"
                stroke="#f2d28e"
                strokeWidth="1.25"
              />
              <circle cx="16" cy="16" r="1.2" fill="#fff2cc" />
            </>
          ) : settings.crosshairStyle === 'minimal' ? (
            <circle cx="16" cy="16" r="1.75" fill="rgba(242,236,220,0.9)" />
          ) : settings.crosshairStyle === 'precision' ? (
            <>
              <line x1="16" y1="6" x2="16" y2="13" stroke="rgba(234,193,116,0.75)" strokeWidth="1" />
              <line x1="16" y1="19" x2="16" y2="26" stroke="rgba(234,193,116,0.75)" strokeWidth="1" />
              <line x1="6" y1="16" x2="13" y2="16" stroke="rgba(234,193,116,0.75)" strokeWidth="1" />
              <line x1="19" y1="16" x2="26" y2="16" stroke="rgba(234,193,116,0.75)" strokeWidth="1" />
              <circle cx="16" cy="16" r="1.1" fill="#f5d996" />
            </>
          ) : (
            <>
              {/* Calm Archival 4-Tick Optical Sight */}
              <line x1="16" y1="7.5" x2="16" y2="11" stroke="rgba(232,226,212,0.58)" strokeWidth="1.15" />
              <line x1="16" y1="21" x2="16" y2="24.5" stroke="rgba(232,226,212,0.58)" strokeWidth="1.15" />
              <line x1="7.5" y1="16" x2="11" y2="16" stroke="rgba(232,226,212,0.58)" strokeWidth="1.15" />
              <line x1="21" y1="16" x2="24.5" y2="16" stroke="rgba(232,226,212,0.58)" strokeWidth="1.15" />
              <circle cx="16" cy="16" r="1.35" fill="rgba(240,234,218,0.88)" />
            </>
          )}
        </svg>

        {hoverTarget && !state.activeModal && (
          <div className="mt-3 flex flex-col items-center gap-1.5">
            <div className="relative px-3.5 py-1.5 archival-plate-brass text-[11px] sm:text-xs text-[#f4eee0] whitespace-nowrap flex items-center gap-2">
              <CornerBrackets size={6} color="#e2b96c" inset={2} />
              <span className="font-mono-tabular text-[11px] text-[#e6bd70] bg-[#101311] border border-[#6c5937] px-1.5 py-0.5 leading-none">
                {hoverTarget.kind === 'inspect'
                  ? isMobileMode
                    ? t('hud.crosshairInspectMobile')
                    : t('hud.crosshairInspectDesktop')
                  : isMobileMode
                    ? t('hud.crosshairInteractMobile')
                    : t('hud.crosshairInteractDesktop')}
              </span>
              <span className="font-medium tracking-wide">{localizeText(hoverTarget.label)}</span>
              {Number.isFinite(hoverTarget.distance) && hoverTarget.distance > 0 && (
                <span className="font-mono-tabular text-[10px] text-[#b9ae95]">
                  {hoverTarget.distance.toFixed(1)}m
                </span>
              )}
            </div>
            {hoverTarget.kind === 'dual' && !isMobileMode && (
              <div className="px-2.5 py-0.5 archival-plate text-[10px] text-[#cfc9ba] whitespace-nowrap flex items-center gap-1.5">
                <span className="font-mono-tabular text-[#dfc07a]">[V]</span>
                <span>{t('hud.crosshairDualDetail')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* DANGER / CLOSET HIDING BANNER */}
      {(dangerInfo.inDanger && dangerInfo.label) || state.isHidingInCloset ? (
        <div
          className={`fixed left-1/2 -translate-x-1/2 w-[min(430px,calc(100vw-24px))] flex justify-center pointer-events-auto ${
            autoPlayEnabled ? 'top-[184px] sm:top-20' : 'top-[104px] sm:top-20'
          }`}
        >
          {dangerInfo.inDanger && dangerInfo.label ? (
            <div
              role="alert"
              aria-live="assertive"
              className="relative px-4 py-2 bg-gradient-to-b from-[#541b15]/96 to-[#3b120e]/97 border border-[#cf5242] shadow-[0_10px_28px_rgba(0,0,0,0.65)] text-xs text-[#fbe2de] tracking-wide text-center"
            >
              <CornerBrackets size={7} color="#f08373" inset={2} />
              {localizeText(dangerInfo.label)}
            </div>
          ) : (
            <div className="relative flex items-center gap-3 px-4 py-2 archival-plate text-xs text-[#dde6df]">
              <CornerBrackets size={7} color="#8ba897" inset={2} />
              <span>{t('hud.hidingCloset')}</span>
              <button
                type="button"
                tabIndex={-1}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLeaveCloset();
                }}
                className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] archival-btn text-[#edf2ef] cursor-pointer shrink-0"
              >
                {t('hud.leaveCloset')}
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* NARRATIVE FEEDBACK CAPTION WITH BRASS FINIALS (Desktop floating above dock) */}
      {!isMobileMode && state.lastMessage && (
        <div
          data-testid="hud-narrative-toast"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={`fixed left-1/2 -translate-x-1/2 transition-all duration-200 px-4 sm:px-5 py-2 archival-plate text-xs sm:text-[13px] prose-archival text-[#efe9da] text-center flex items-center gap-3 ${
            dockCollapsed ? 'bottom-12 max-w-2xl' : 'bottom-[128px] max-w-2xl'
          }`}
        >
          <span aria-hidden="true" className="text-[#b89254] text-[10px] shrink-0">◇</span>
          <span>{localizeText(state.lastMessage)}</span>
          <span aria-hidden="true" className="text-[#b89254] text-[10px] shrink-0">◇</span>
        </div>
      )}

      {/* MOBILE VIRTUAL THUMBSTICK + CONTEXTUAL INTERACT BUTTON */}
      {isMobileMode && (
        <MobileControls
          hoverTarget={hoverTarget}
          dockCollapsed={dockCollapsed}
          hasSelectedItem={state.selectedItem !== null || state.selectedCampaignItem !== null}
          disabled={state.activeModal !== null}
          isHidingInCloset={state.isHidingInCloset}
          onVirtualMove={onVirtualMove}
          onInteractCenter={onInteractCenter}
          onInspectCenter={onInspectCenter}
          onLeaveCloset={onLeaveCloset}
        />
      )}

      {/* DYNAMIC ZERO-CLUTTER POSTURE & STAMINA MICRO-STRIP (Only visible while crouching, zooming, or sprinting) */}
      {((posture && (posture.crouching || posture.zooming || posture.stamina < 0.98)) || uvModeActive) && (
        <div
          data-testid="hud-posture-strip"
          className={`fixed left-3 sm:left-5 flex items-center gap-2 pointer-events-none transition-all duration-150 ${
            dockCollapsed ? 'bottom-12' : 'bottom-[132px]'
          }`}
        >
          {uvModeActive && (
            <span className="text-[#c8a8ff] tracking-wider font-semibold">
              {language === 'en' ? 'UV 365nm' : '紫外燈 365nm'}
            </span>
          )}
          {posture?.crouching && (
            <span className="archival-plate px-2 py-0.5 font-mono-tabular text-[10px] tracking-wider text-[#e5be70]">
              {language === 'en' ? 'CROUCH' : language === 'ja' ? 'しゃがみ' : '蹲伏'}
            </span>
          )}
          {posture?.zooming && (
            <span className="archival-plate px-2 py-0.5 font-mono-tabular text-[10px] tracking-wider text-[#9cc6e0]">
              {language === 'en' ? 'FOCUS' : language === 'ja' ? 'ズーム' : '聚焦'}
            </span>
          )}
          {posture && posture.stamina < 0.98 && (
            <div className="archival-plate px-2 py-1 flex items-center gap-1.5">
              <span className="font-mono-tabular text-[9px] text-[#b5afa0]">
                {language === 'en' ? 'STM' : '體力'}
              </span>
              <div className="w-20 h-1.5 bg-[#1a201d] overflow-hidden">
                <div
                  className={`h-full origin-left transition-transform duration-75 ${
                    posture.exhausted ? 'bg-[#cf5242]' : 'bg-[#d9b265]'
                  }`}
                  style={{ transform: `scaleX(${Math.max(0, Math.min(1, posture.stamina))})` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* COLLAPSIBLE BOTTOM EQUIPMENT TRAY & SECTOR SWITCHBOARD DOCK */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className={`fixed left-1/2 -translate-x-1/2 bottom-0 w-[min(1120px,100vw)] sm:w-[min(1120px,96vw)] transition-transform duration-200 pointer-events-auto ${
          dockCollapsed ? 'translate-y-[calc(100%-30px)] sm:translate-y-[calc(100%-30px)]' : 'translate-y-0'
        }`}
      >
        {/* Machined Brass Drawer Latch Tab */}
        <div className="flex justify-center">
          <button
            type="button"
            tabIndex={-1}
            aria-expanded={!dockCollapsed}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleDock();
            }}
            className="px-4 h-[30px] flex items-center gap-2 bg-gradient-to-b from-[#202623]/96 to-[#141917]/97 hover:from-[#29312d] hover:to-[#1b211e] border border-b-0 border-[#585445] shadow-[inset_0_1px_0_rgba(235,216,178,0.16)] text-[11px] text-[#d2cbbd] cursor-pointer transition-colors"
          >
            <span aria-hidden="true" className="flex gap-0.5 opacity-60">
              <span className="w-[1px] h-2.5 bg-[#b89254]" />
              <span className="w-[1px] h-2.5 bg-[#b89254]" />
            </span>
            <ChevronIcon up={dockCollapsed} />
            <span className="hidden sm:inline">
              {dockCollapsed ? t('hud.dockExpandDesktop') : t('hud.dockCollapseDesktop')}
            </span>
            <span className="sm:hidden">
              {dockCollapsed ? t('hud.dockExpandMobile') : t('hud.dockCollapseMobile')}
            </span>
            <span aria-hidden="true" className="flex gap-0.5 opacity-60">
              <span className="w-[1px] h-2.5 bg-[#b89254]" />
              <span className="w-[1px] h-2.5 bg-[#b89254]" />
            </span>
          </button>
        </div>

        {/* Main Bottom Dock Surface */}
        <div className="relative archival-plate border-b-0 px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex flex-col gap-2">
          <CornerBrackets size={8} color="#9e7f4a" inset={2} />

          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            {/* Recessed Inventory Tray (L1 + Campaign items unified) */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto flex-nowrap no-scrollbar flex-1 min-w-0 archival-well p-1"
              role="region"
              aria-label={t('hud.inventoryAria')}
            >
              {totalItems === 0 ? (
                <span className="text-[11px] sm:text-xs text-[#9c988c] py-2 px-2.5 truncate italic">
                  {t('hud.inventoryEmpty')}
                </span>
              ) : (
                <>
                  {state.inventory.map((itemId, idx) => {
                    const locItem = itemText(itemId);
                    const isSel = state.selectedItem === itemId;
                    const isCombinable = Boolean(ITEM_META[itemId].combinableWith);
                    return (
                      <button
                        key={itemId}
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          handleInventoryClick(itemId);
                        }}
                        title={`${locItem.name} — ${locItem.description}`}
                        className={`relative min-h-[44px] sm:h-11 px-2.5 shrink-0 flex items-center gap-2 border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          isSel
                            ? 'bg-gradient-to-b from-[#493822] to-[#342717] border-[#d9ac5e] text-[#faf1dd] shadow-[inset_0_1px_0_rgba(255,236,192,0.28)]'
                            : 'bg-gradient-to-b from-[#1e2421] to-[#161b18] border-[#3c433e] text-[#dbd6c8] hover:border-[#6a6350] hover:from-[#262e2a]'
                        }`}
                      >
                        {isSel && (
                          <span aria-hidden="true" className="absolute inset-x-1.5 top-0 h-[2px] bg-[#f0cb7e]" />
                        )}
                        <span className="hidden sm:inline-flex items-center justify-center w-4 h-4 bg-[#101412] border border-[#424844] font-mono-tabular text-[10px] text-[#b5ae9d]">
                          {idx + 1}
                        </span>
                        <ItemIconSvg itemId={itemId} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span>{locItem.name}</span>
                        {isCombinable && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rotate-45 bg-[#d4a454]/80 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}

                  {state.campaignItems.map((cItemId) => {
                    if (!CAMPAIGN_ITEMS_META[cItemId]) return null;
                    const locItem = campaignItemText(cItemId);
                    const isSel = state.selectedCampaignItem === cItemId;
                    return (
                      <button
                        key={cItemId}
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          handleCampaignItemClick(cItemId);
                        }}
                        title={`${locItem.name} — ${locItem.description}`}
                        className={`relative min-h-[44px] sm:h-11 px-2.5 shrink-0 flex items-center gap-2 border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          isSel
                            ? 'bg-gradient-to-b from-[#493822] to-[#342717] border-[#d9ac5e] text-[#faf1dd] shadow-[inset_0_1px_0_rgba(255,236,192,0.28)]'
                            : 'bg-gradient-to-b from-[#1d2622] to-[#151d1a] border-[#45564d] text-[#dce0d5] hover:border-[#788a7d] hover:from-[#25312c]'
                        }`}
                      >
                        {isSel && (
                          <span aria-hidden="true" className="absolute inset-x-1.5 top-0 h-[2px] bg-[#f0cb7e]" />
                        )}
                        <CampaignItemIconSvg itemId={cItemId} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span>{locItem.name}</span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {/* Combine Action + Engraved Chapter Sector Switchboard (Desktop) */}
            <div className="flex items-center gap-2 shrink-0">
              {state.selectedItem && ITEM_META[state.selectedItem].combinableWith && (() => {
                const partners = ITEM_META[state.selectedItem].combinableWith ?? [];
                const partner = partners.find((p) => state.inventory.includes(p));
                const hasPartner = Boolean(partner);
                return (
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      if (partner && state.selectedItem) {
                        onCombineItems(state.selectedItem, partner);
                        setCombineMode(false);
                      } else {
                        setCombineMode((v) => !v);
                      }
                    }}
                    className={`min-h-[42px] px-3 text-xs cursor-pointer whitespace-nowrap ${
                      hasPartner || combineMode
                        ? 'archival-cta text-[#fff7eb]'
                        : 'archival-btn-brass text-[#f7ebd2]'
                    }`}
                  >
                    {partner
                      ? `${t('hud.combineBtn')} (${itemText(partner).name})`
                      : combineMode
                        ? t('hud.combineActive')
                        : t('hud.combineBtn')}
                  </button>
                );
              })()}

              {/* Current chapter room switchboard */}
              <div className="hidden lg:flex items-center gap-1 border-l border-[#3a403c] pl-2.5">
                {levelMeta.roomIds.map((rId) => {
                  const visited = state.visitedRooms.includes(rId);
                  const active = state.currentRoom === rId;
                  const rLoc = roomText(rId);
                  return (
                    <button
                      key={rId}
                      type="button"
                      tabIndex={-1}
                      disabled={!visited && !active}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        if (visited && !active) onJumpRoom(rId);
                      }}
                      title={
                        visited
                          ? t('hud.roomGoTitle', { room: rLoc.name })
                          : t('hud.roomLockedTitle', { room: rLoc.name })
                      }
                      className={`relative h-9 px-2 text-[11px] font-mono-tabular border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-gradient-to-b from-[#544026] to-[#3c2d19] border-[#d4a557] text-[#faf1dc]'
                          : visited
                            ? 'bg-[#1b201e] border-[#3f4642] text-[#cac6ba] hover:bg-[#272f2b] hover:border-[#6a6757] cursor-pointer'
                            : 'bg-[#101412] border-[#252a27] text-[#5e6460] cursor-not-allowed'
                      }`}
                    >
                      {rLoc.shortName}
                      {active && (
                        <span aria-hidden="true" className="absolute inset-x-1 bottom-0 h-[2px] bg-[#f0cb7c]" />
                      )}
                    </button>
                  );
                })}
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenNotebook('map');
                  }}
                  title={t('hud.fullMapTitle')}
                  className="h-9 px-2.5 flex items-center gap-1.5 archival-btn-brass text-[11px] text-[#f5e7c8] cursor-pointer whitespace-nowrap ml-0.5"
                >
                  <MapIcon className="w-3.5 h-3.5 text-[#f0ce86]" />
                  <span>{t('hud.fullMapBtn')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Selected item concise description */}
          {selectedDescription && (
            <div className="text-[11px] text-[#ccc6b8] border-t border-[#2e3430] pt-1.5 flex items-center justify-between gap-3 px-0.5">
              <span className="truncate sm:whitespace-normal">
                <strong className="text-[#eccf95] font-medium mr-2">
                  {selectedDescription.name}
                </strong>
                {selectedDescription.description}
              </span>
              {combineMode && (
                <span className="text-[#e6a66c] shrink-0 font-medium">{t('hud.combineHint')}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
