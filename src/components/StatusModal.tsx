import React, { useRef } from 'react';
import { GameState, LevelId, RoomId } from '../game/types';
import { CAMPAIGN_ROOMS } from '../game/campaignData';
import { QualityTier, UserSettings } from '../game/settings';
import { useI18n } from '../game/i18nContext';
import { ChaptersIcon } from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useModalFocusTrap } from './useModalFocusTrap';
import {
  ArchivalSealSvg,
  BrassRule,
  CornerBrackets,
  KeyCap,
  RelicSocketStrip,
} from './UiOrnament';

interface StatusModalProps {
  state: GameState;
  settings: UserSettings;
  autoPlayEnabled?: boolean;
  onToggleAutoPlay?: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onContinueNextLevel: (nextRoom: RoomId) => void;
  onOpenChapterSelect: (initialLevel?: LevelId) => void;
  onOpenCampaignMap: () => void;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  state,
  settings,
  autoPlayEnabled = false,
  onToggleAutoPlay,
  onUpdateSettings,
  onResume,
  onRestart,
  onReturnTitle,
  onContinueNextLevel,
  onOpenChapterSelect,
  onOpenCampaignMap,
}) => {
  const { t, levelText, roomText } = useI18n();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const isOpen = state.phase === 'paused' || state.phase === 'gameover';

  useModalFocusTrap(dialogRef, isOpen, state.phase);

  if (!isOpen) return null;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const roomSpec = CAMPAIGN_ROOMS[state.currentRoom];
  const locLevel = levelText(roomSpec.levelId);
  const locRoom = roomText(state.currentRoom);
  const roomsRatio = Math.min(100, Math.round((state.visitedRooms.length / 47) * 100));

  if (state.phase === 'paused') {
    const qualityOptions: Array<{ id: QualityTier; label: string }> = [
      { id: 'auto', label: t('status.qualityAuto') },
      { id: 'high', label: t('status.qualityHigh') },
      { id: 'low', label: t('status.qualityLow') },
    ];

    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-black/82 p-4"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={t('status.pauseDialogAria')}
          className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto prison-scroll archival-plate p-5 sm:p-6 text-[#eee8da] focus:outline-none"
        >
          <CornerBrackets size={11} color="#c29b57" rivets inset={4} />

          <div className="text-xs text-[#dfb66b] tracking-kicker">
            {locLevel.name} · {locRoom.name}
          </div>
          <h2 className="font-display-emblem text-xl sm:text-2xl font-semibold mt-0.5 text-[#f6efe0]">
            {t('status.pausedTitle')}
          </h2>

          <BrassRule compact className="mt-2.5" />

          {/* 3 Recessed Field Telemetry Readouts */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="archival-well p-2 flex flex-col justify-between">
              <div className="text-[11px] text-[#aba69a]">{t('status.statTime')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-0.5 text-[#f5eedc]">
                {formatTime(state.elapsedSeconds)}
              </div>
            </div>
            <div className="archival-well p-2 flex flex-col justify-between">
              <div className="text-[11px] text-[#aba69a]">{t('status.statRooms')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-0.5 text-[#e3b868]">
                {state.visitedRooms.length}/47
              </div>
              <div aria-hidden="true" className="mt-1 h-[2px] w-full bg-[#242a26] overflow-hidden">
                <div
                  className="h-full bg-[#cfa255] origin-left"
                  style={{ transform: `scaleX(${roomsRatio / 100})` }}
                />
              </div>
            </div>
            <div className="archival-well p-2 flex flex-col justify-between items-center">
              <div className="text-[11px] text-[#aba69a]">{t('status.statRelics')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-0.5 text-[#eccd82]">
                {state.collectibles.length}/6
              </div>
              <RelicSocketStrip foundCount={state.collectibles.length} className="mt-0.5" />
            </div>
          </div>

          {/* Language, Audio, BGM, Sensitivity & Graphics Quality Settings */}
          <div className="mt-3 p-3.5 archival-well flex flex-col gap-2.5">
            <div className="text-xs font-semibold text-[#e0c184] tracking-kicker">
              {t('status.settingsHeading')}
            </div>

            {/* Language Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-[#29302c]">
              <span className="text-[#e0dacb]">{t('lang.label')}</span>
              <LanguageSwitcher compact />
            </div>

            {/* Auto-Play Mode Toggle */}
            {onToggleAutoPlay && (
              <div className="flex items-center justify-between gap-2 text-xs pb-2 border-b border-[#29302c]">
                <span className="text-[#e0dacb]">{t('autoplay.statusToggleLabel')}</span>
                <button
                  type="button"
                  data-testid="settings-autoplay-toggle"
                  aria-pressed={autoPlayEnabled}
                  onClick={onToggleAutoPlay}
                  className={`min-h-[44px] sm:min-h-[34px] px-3 border text-[11px] cursor-pointer transition-colors ${
                    autoPlayEnabled
                      ? 'bg-[#223d2d] border-[#6cb788] text-[#eef9f1]'
                      : 'archival-btn text-[#a5a094]'
                  }`}
                >
                  {autoPlayEnabled ? t('status.toggleOn') : t('status.volumeOff')}
                </button>
              </div>
            )}

            {/* BGM Toggle + Machined Brass Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="bgm-vol-slider" className="text-[#e0dacb]">
                  {t('status.bgmLabel')}
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-[#c2bba9]">
                    {settings.bgmEnabled
                      ? `${Math.round(settings.bgmVolume * 100)}%`
                      : t('status.volumeOff')}
                  </span>
                  <button
                    type="button"
                    data-testid="settings-bgm-toggle"
                    aria-pressed={settings.bgmEnabled}
                    onClick={() => onUpdateSettings({ bgmEnabled: !settings.bgmEnabled })}
                    className={`min-h-[44px] sm:min-h-[32px] px-2.5 text-[11px] cursor-pointer transition-colors ${
                      settings.bgmEnabled
                        ? 'archival-btn-brass text-[#faf0d9]'
                        : 'archival-btn text-[#9b968a]'
                    }`}
                  >
                    {settings.bgmEnabled ? t('status.toggleOn') : t('status.toggleMuted')}
                  </button>
                </div>
              </div>
              <input
                id="bgm-vol-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.bgmVolume * 100)}
                aria-valuetext={
                  settings.bgmEnabled
                    ? `${Math.round(settings.bgmVolume * 100)}%`
                    : t('status.volumeOff')
                }
                disabled={!settings.bgmEnabled}
                onChange={(e) => onUpdateSettings({ bgmVolume: Number(e.target.value) / 100 })}
                className="w-full archival-range cursor-pointer"
              />
            </div>

            {/* SFX & Ambience Toggle + Machined Brass Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="sfx-vol-slider" className="text-[#e0dacb]">
                  {t('status.sfxLabel')}
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] text-[#c2bba9]">
                    {settings.sfxEnabled
                      ? `${Math.round(settings.sfxVolume * 100)}%`
                      : t('status.volumeOff')}
                  </span>
                  <button
                    type="button"
                    data-testid="settings-sfx-toggle"
                    aria-pressed={settings.sfxEnabled}
                    onClick={() => onUpdateSettings({ sfxEnabled: !settings.sfxEnabled })}
                    className={`min-h-[44px] sm:min-h-[32px] px-2.5 text-[11px] cursor-pointer transition-colors ${
                      settings.sfxEnabled
                        ? 'archival-btn-brass text-[#faf0d9]'
                        : 'archival-btn text-[#9b968a]'
                    }`}
                  >
                    {settings.sfxEnabled ? t('status.toggleOn') : t('status.toggleMuted')}
                  </button>
                </div>
              </div>
              <input
                id="sfx-vol-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.sfxVolume * 100)}
                aria-valuetext={
                  settings.sfxEnabled
                    ? `${Math.round(settings.sfxVolume * 100)}%`
                    : t('status.volumeOff')
                }
                disabled={!settings.sfxEnabled}
                onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })}
                className="w-full archival-range cursor-pointer"
              />
            </div>

            {/* Look Sensitivity Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="look-sens-slider" className="text-[#e0dacb]">
                  {t('status.sensLabel')}
                </label>
                <span className="font-mono-tabular text-[11px] text-[#e0c48b]">
                  {settings.lookSensitivity.toFixed(1)}x
                </span>
              </div>
              <input
                id="look-sens-slider"
                type="range"
                min={40}
                max={200}
                step={10}
                value={Math.round(settings.lookSensitivity * 100)}
                aria-valuetext={`${settings.lookSensitivity.toFixed(1)}x`}
                onChange={(e) =>
                  onUpdateSettings({ lookSensitivity: Number(e.target.value) / 100 })
                }
                className="w-full archival-range cursor-pointer"
              />
            </div>

            {/* Quality Tier */}
            <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">{t('status.qualityLabel')}</span>
              <div
                className="inline-flex items-center border border-[#3c433e] divide-x divide-[#323834]"
                role="group"
                aria-label={t('status.qualityLabel')}
              >
                {qualityOptions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    aria-pressed={settings.qualityTier === q.id}
                    onClick={() => onUpdateSettings({ qualityTier: q.id })}
                    className={`min-h-[44px] sm:min-h-[32px] px-2.5 text-[11px] cursor-pointer transition-colors ${
                      settings.qualityTier === q.id
                        ? 'bg-[#544026] text-[#faf1dc]'
                        : 'bg-[#141816] text-[#a5a094] hover:text-[#e6dfd0]'
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={onResume}
              className="w-full py-2.5 min-h-[44px] archival-cta text-[#fbf5e8] text-sm font-medium tracking-cta cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{t('status.resumeBtn')}</span>
              <KeyCap className="hidden sm:inline-flex bg-[#542815]/85 border-[#dfab80]/70 text-[#fae6c8]">
                ESC
              </KeyCap>
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="pause-chapter-select-btn"
                onClick={() => onOpenChapterSelect(roomSpec.levelId)}
                className="w-full py-2.5 min-h-[44px] px-3 archival-btn-brass text-[#faf0d9] text-sm cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <ChaptersIcon className="w-4 h-4 text-[#e5be70]" />
                <span>{t('status.chapterSelectBtn')}</span>
              </button>
              <button
                type="button"
                onClick={onOpenCampaignMap}
                className="w-full py-2.5 min-h-[44px] px-3 archival-btn text-[#e6dfd0] text-sm cursor-pointer whitespace-nowrap"
              >
                {t('title.mapBtn')}
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 py-2.5 min-h-[44px] archival-btn text-[#dbd6c8] text-sm cursor-pointer"
              >
                {t('status.restartBtn')}
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="flex-1 py-2.5 min-h-[44px] archival-well hover:bg-[#1e2421] text-[#bdb7a8] text-sm cursor-pointer transition-colors"
              >
                {t('status.returnTitleBtn')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Ceremonial Victory / Chapter Clear / Normal Ending / True Ending Dossier Modal
  const snap = state.victorySnapshot;
  const endingType = snap?.endingType ?? state.endingType ?? 'chapter_clear';
  const nextRoom = snap?.nextLevelStartRoom;
  const collectiblesFound = snap?.collectiblesFound ?? state.collectibles.length;

  const copy =
    endingType === 'true'
      ? {
          eyebrow: t('status.endingTrueEyebrow'),
          title: t('status.endingTrueTitle'),
          body: t('status.endingTrueBody'),
        }
      : endingType === 'normal'
        ? {
            eyebrow: t('status.endingNormalEyebrow'),
            title: t('status.endingNormalTitle'),
            body: t('status.endingNormalBody'),
          }
        : {
            eyebrow: t('status.endingChapterEyebrow'),
            title: t('status.endingChapterTitle'),
            body: t('status.endingChapterBody'),
          };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/86 p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        className={`relative w-full max-w-lg max-h-[88dvh] overflow-y-auto prison-scroll p-6 sm:p-8 text-[#f0eadc] focus:outline-none ${
          endingType === 'true' ? 'archival-plate-brass' : 'archival-plate'
        }`}
      >
        <CornerBrackets
          size={12}
          color={endingType === 'true' ? '#e5be70' : '#b89254'}
          rivets
          inset={4}
        />

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="font-display-serif text-xs text-[#dfb66b] tracking-kicker">
              {copy.eyebrow}
            </div>
            <h2 className="font-display-emblem text-2xl sm:text-3xl font-semibold mt-1.5 text-[#faf4e6]">
              {copy.title}
            </h2>
          </div>
          <ArchivalSealSvg variant={endingType} className="w-14 h-14 sm:w-16 sm:h-16 shrink-0" />
        </div>

        <BrassRule className="my-4" />

        <p className="text-[13.5px] sm:text-[15px] text-[#dcd6c8] prose-archival">{copy.body}</p>

        {snap && (
          <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="archival-well p-2.5">
              <div className="text-[11px] text-[#aba69a]">{t('status.snapTime')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#f5eedc]">
                {formatTime(snap.clearSeconds)}
              </div>
            </div>
            <div className="archival-well p-2.5">
              <div className="text-[11px] text-[#aba69a]">{t('status.snapClues')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#dfb466]">
                {snap.cluesFound}/{snap.totalClues}
              </div>
            </div>
            <div className="archival-well p-2.5 flex flex-col items-center">
              <div className="text-[11px] text-[#aba69a]">{t('status.snapRelics')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#eccb7a]">
                {collectiblesFound}/6
              </div>
            </div>
            <div className="archival-well p-2.5">
              <div className="text-[11px] text-[#aba69a]">{t('status.snapAlerts')}</div>
              <div className="font-mono-tabular text-base font-semibold mt-1 text-[#e6987e]">
                {snap.alertsTriggered}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {endingType === 'chapter_clear' && nextRoom && (
            <button
              type="button"
              onClick={() => onContinueNextLevel(nextRoom)}
              className="w-full py-3 min-h-[48px] archival-cta text-[#fbf5e8] text-sm font-medium tracking-cta cursor-pointer"
            >
              {t('status.nextLevelL2')}
            </button>
          )}

          {endingType === 'normal' && collectiblesFound < 6 && (
            <button
              type="button"
              onClick={onOpenCampaignMap}
              className="w-full py-3 min-h-[46px] archival-btn-brass text-[#fcf3df] text-sm font-medium cursor-pointer"
            >
              {t('status.findRemainingRelics')}
            </button>
          )}

          <button
            type="button"
            data-testid="ending-chapter-select-btn"
            onClick={() => onOpenChapterSelect(roomSpec.levelId)}
            className="w-full py-3 min-h-[46px] archival-btn-brass text-[#faf0d9] text-sm font-medium cursor-pointer flex items-center justify-center gap-2"
          >
            <ChaptersIcon className="w-4 h-4 text-[#e5be70]" />
            <span>{t('status.chapterSelectBtn')}</span>
          </button>

          <div className="flex gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className={`flex-1 py-3 min-h-[46px] text-sm font-medium tracking-cta cursor-pointer ${
                endingType === 'chapter_clear'
                  ? 'archival-btn text-[#e2dcd0]'
                  : 'archival-cta text-[#fbf5e8]'
              }`}
            >
              {t('status.playAgain')}
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="px-4 sm:px-5 py-3 min-h-[46px] archival-btn text-[#d6d0c2] text-sm cursor-pointer"
            >
              {t('status.backToTitle')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
