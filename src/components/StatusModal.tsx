import { CHAPTER_BGM_TRACKS } from '../engine/audio';
import React, { useRef, useState } from 'react';
import { GameState, LevelId, RoomId } from '../game/types';
import { CAMPAIGN_ROOMS } from '../game/campaignData';
import { QualityTier, UserSettings } from '../game/settings';
import { useI18n } from '../game/i18nContext';
import { getLocalizedLevel } from '../game/i18n';
import { ChaptersIcon, Cube3dIcon } from './Icons';
import { exportCampaignSaveJson } from '../game/campaignState';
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
  onAuditionBgm?: (levelId: LevelId | null) => void;
  auditionTrackId?: LevelId | null;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onContinueNextLevel: (nextRoom: RoomId) => void;
  onOpenChapterSelect: (initialLevel?: LevelId) => void;
  onOpenCampaignMap: () => void;
  onOpenModelGallery?: () => void;
  onImportSaveJson?: (rawJson: string) => boolean;
}

export const StatusModal: React.FC<StatusModalProps> = ({
  state,
  settings,
  autoPlayEnabled = false,
  onToggleAutoPlay,
  onUpdateSettings,
  onAuditionBgm,
  auditionTrackId = null,
  onResume,
  onRestart,
  onReturnTitle,
  onContinueNextLevel,
  onOpenChapterSelect,
  onOpenCampaignMap,
  onOpenModelGallery,
  onImportSaveJson,
}) => {
  const { t, lang: language, levelText, roomText } = useI18n();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [ioNotice, setIoNotice] = useState<string | null>(null);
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

            {/* v1.1.0 Camera FOV Slider */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-[#29302c]">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="fov-slider" className="text-[#e0dacb]">
                  {language === 'en' ? 'Camera FOV' : language === 'ja' ? '視野角 FOV' : language === 'zh-Hans' ? '镜头视野角 (FOV)' : '鏡頭視野角 (FOV)'}
                </label>
                <span className="font-mono-tabular text-[11px] text-[#e0c48b]">
                  {settings.fov}°
                </span>
              </div>
              <input
                id="fov-slider"
                type="range"
                min={55}
                max={85}
                step={1}
                value={settings.fov}
                onChange={(e) => onUpdateSettings({ fov: Number(e.target.value) })}
                className="w-full archival-range cursor-pointer"
              />
            </div>

            {/* v1.1.0 Head-Bob Toggle + Crosshair Style + Difficulty Preset */}
            <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en' ? 'Head-Bob Motion' : language === 'ja' ? '歩行揺れ' : language === 'zh-Hans' ? '行走镜头晃动' : '行走鏡頭晃動'}
              </span>
              <button
                type="button"
                aria-pressed={settings.headBobEnabled}
                onClick={() => onUpdateSettings({ headBobEnabled: !settings.headBobEnabled })}
                className={`min-h-[34px] px-3 border text-[11px] cursor-pointer transition-colors ${
                  settings.headBobEnabled
                    ? 'archival-btn-brass text-[#faf0d9]'
                    : 'archival-btn text-[#9b968a]'
                }`}
              >
                {settings.headBobEnabled ? t('status.toggleOn') : t('status.volumeOff')}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en' ? 'Crosshair' : language === 'ja' ? '照準スタイル' : language === 'zh-Hans' ? '准心样式' : '準心樣式'}
              </span>
              <div className="inline-flex border border-[#3c433e] divide-x divide-[#323834]">
                {(['archival', 'minimal', 'precision'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    aria-pressed={settings.crosshairStyle === style}
                    onClick={() => onUpdateSettings({ crosshairStyle: style })}
                    className={`min-h-[32px] px-2.5 text-[11px] cursor-pointer transition-colors ${
                      settings.crosshairStyle === style
                        ? 'bg-[#544026] text-[#faf1dc]'
                        : 'bg-[#141816] text-[#a5a094] hover:text-[#e6dfd0]'
                    }`}
                  >
                    {style === 'archival'
                      ? language === 'en' ? 'Brass' : '黃銅'
                      : style === 'minimal'
                        ? language === 'en' ? 'Dot' : '極簡'
                        : language === 'en' ? 'Cross' : '精密'}
                  </button>
                ))}
              </div>
            </div>

            {/* v1.4.0 High-Contrast Accessibility Reticle Toggle */}
            <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en'
                  ? 'High-Contrast Reticle'
                  : language === 'ja'
                    ? '高コントラスト照準'
                    : language === 'zh-Hans'
                      ? '高对比度准心'
                      : '高對比度準心'}
              </span>
              <button
                type="button"
                data-testid="settings-high-contrast-reticle"
                aria-pressed={settings.highContrastReticle}
                onClick={() =>
                  onUpdateSettings({ highContrastReticle: !settings.highContrastReticle })
                }
                className={`min-h-[34px] px-3 border text-[11px] cursor-pointer transition-colors ${
                  settings.highContrastReticle
                    ? 'archival-btn-brass text-[#faf0d9]'
                    : 'archival-btn text-[#9b968a]'
                }`}
              >
                {settings.highContrastReticle ? t('status.toggleOn') : t('status.volumeOff')}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en' ? 'Difficulty' : language === 'ja' ? '難易度' : language === 'zh-Hans' ? '游戏难度' : '遊戲難度'}
              </span>
              <div className="inline-flex border border-[#3c433e] divide-x divide-[#323834]">
                {(['explorer', 'standard', 'hardcore'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    aria-pressed={settings.difficulty === diff}
                    onClick={() => onUpdateSettings({ difficulty: diff })}
                    className={`min-h-[32px] px-2.5 text-[11px] cursor-pointer transition-colors ${
                      settings.difficulty === diff
                        ? 'bg-[#544026] text-[#faf1dc]'
                        : 'bg-[#141816] text-[#a5a094] hover:text-[#e6dfd0]'
                    }`}
                  >
                    {diff === 'explorer'
                      ? language === 'en' ? 'Explorer' : '探索'
                      : diff === 'standard'
                        ? language === 'en' ? 'Standard' : '標準'
                        : language === 'en' ? 'Hardcore' : '硬派'}
                  </button>
                ))}
              </div>
            </div>

            {/* v1.5.0 Acoustic EQ Profile */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en'
                  ? 'Acoustic EQ Profile'
                  : language === 'ja'
                    ? '音響イコライザー'
                    : language === 'zh-Hans'
                      ? '声学均衡模式'
                      : '聲學均衡模式'}
              </span>
              <div className="inline-flex border border-[#3c433e] divide-x divide-[#323834]">
                {(['balanced', 'night', 'forensic'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`settings-acoustic-${mode}`}
                    aria-pressed={settings.acousticProfile === mode}
                    onClick={() => onUpdateSettings({ acousticProfile: mode })}
                    className={`min-h-[32px] px-2.5 text-[11px] cursor-pointer transition-colors ${
                      settings.acousticProfile === mode
                        ? 'bg-[#544026] text-[#faf1dc]'
                        : 'bg-[#141816] text-[#a5a094] hover:text-[#e6dfd0]'
                    }`}
                  >
                    {mode === 'balanced'
                      ? language === 'en' ? 'Balanced' : language === 'ja' ? '標準' : '均衡'
                      : mode === 'night'
                        ? language === 'en' ? 'Night' : language === 'ja' ? '深夜' : '深夜'
                        : language === 'en' ? 'Forensic' : language === 'ja' ? '鑑識' : '鑑識'}
                  </button>
                ))}
              </div>
            </div>

            {/* v1.2.0 Visual Film Color Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en' ? 'Film Color Grade' : language === 'ja' ? 'フィルム色調' : language === 'zh-Hans' ? '画面色温滤镜' : '畫面色溫濾鏡'}
              </span>
              <div className="inline-flex border border-[#3c433e] divide-x divide-[#323834]">
                {(['standard', 'noir', 'phosphor', 'sepia'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={settings.visualFilter === preset}
                    onClick={() => onUpdateSettings({ visualFilter: preset })}
                    className={`min-h-[32px] px-2 text-[11px] cursor-pointer transition-colors ${
                      settings.visualFilter === preset
                        ? 'bg-[#544026] text-[#faf1dc]'
                        : 'bg-[#141816] text-[#a5a094] hover:text-[#e6dfd0]'
                    }`}
                  >
                    {preset === 'standard'
                      ? language === 'en' ? 'Std' : '標準'
                      : preset === 'noir'
                        ? language === 'en' ? 'Noir' : '黑白'
                        : preset === 'phosphor'
                          ? language === 'en' ? 'CRT' : '螢光'
                          : language === 'en' ? 'Sepia' : '棕褐'}
                  </button>
                ))}
              </div>
            </div>

            {/* v1.3.0 Field Radio — Archival BGM Audition Jukebox */}
            {onAuditionBgm && (
              <div className="flex flex-col gap-2 text-xs pt-2.5 border-t border-[#29302c]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#e0dacb] font-medium">
                    {language === 'en'
                      ? 'Field Radio · Campaign BGM Jukebox'
                      : language === 'ja'
                        ? 'フィールドラジオ・戦役BGM試聴'
                        : language === 'zh-Hans'
                          ? '现场电台 · 七章原声试听机'
                          : '現場電台 · 七章原聲試聽機'}
                  </span>
                  {auditionTrackId && (
                    <button
                      type="button"
                      onClick={() => onAuditionBgm(null)}
                      className="px-2 py-0.5 border border-[#4a4232] bg-[#1b1913] text-[10px] text-[#e5be70] cursor-pointer hover:bg-[#2a2419]"
                    >
                      {language === 'en' ? 'Auto Chapter' : language === 'ja' ? '章自動へ戻す' : '恢復自動章節配樂'}
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {CHAPTER_BGM_TRACKS.map((track) => {
                    const active = auditionTrackId === track.key;
                    const label = getLocalizedLevel(track.key as LevelId, language).shortName;
                    return (
                      <button
                        key={track.key}
                        type="button"
                        data-testid={`field-radio-${track.key}`}
                        onClick={() => onAuditionBgm(active ? null : (track.key as LevelId))}
                        className={`px-2 py-1.5 text-left border text-[10px] truncate cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#3d301d] border-[#d6ab5e] text-[#faf1dc]'
                            : 'bg-[#121614] border-[#2a312d] text-[#b4aea0] hover:bg-[#19201c] hover:text-[#eee8da]'
                        }`}
                        title={label}
                      >
                        <span className="font-mono-tabular text-[#d1a95e] mr-1">{track.key}</span>
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Save JSON Export / Import */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#29302c]">
              <span className="text-[#e0dacb]">
                {language === 'en' ? 'Save Archive (JSON)' : language === 'ja' ? 'セーブデータ入出力' : language === 'zh-Hans' ? '存档备份 (JSON)' : '存檔備份 (JSON)'}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([exportCampaignSaveJson(state)], {
                      type: 'application/json',
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'escape-room-campaign-v1.5.0-save.json';
                    a.click();
                    URL.revokeObjectURL(url);
                    setIoNotice(language === 'en' ? 'Exported!' : '已匯出 JSON');
                  }}
                  className="min-h-[32px] px-2.5 archival-btn text-[11px] text-[#e0dad0] cursor-pointer"
                >
                  {language === 'en' ? 'Export' : '匯出'}
                </button>
                {onImportSaveJson && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const ok = onImportSaveJson(String(reader.result || ''));
                          setIoNotice(
                            ok
                              ? language === 'en' ? 'Imported!' : '已還原存檔'
                              : language === 'en' ? 'Invalid save file' : '無效的存檔檔案',
                          );
                        };
                        reader.readAsText(file);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[32px] px-2.5 archival-btn text-[11px] text-[#e0dad0] cursor-pointer"
                    >
                      {language === 'en' ? 'Import' : '匯入'}
                    </button>
                  </>
                )}
              </div>
              {ioNotice && (
                <div className="w-full text-[11px] text-[#8fd4a4] text-right">{ioNotice}</div>
              )}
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
            {onOpenModelGallery && (
              <button
                type="button"
                onClick={onOpenModelGallery}
                className="w-full py-2.5 min-h-[44px] px-3 archival-btn text-[#d8e6ef] text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Cube3dIcon className="w-4 h-4 text-[#9cc6e0]" />
                <span>
                  {language === 'en'
                    ? '3D Craft Model Gallery'
                    : language === 'ja'
                      ? '3Dモデル展覧室'
                      : language === 'zh-Hans'
                        ? '3D 精细模型展厅'
                        : '3D 精細模型展廳'}
                </span>
              </button>
            )}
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
