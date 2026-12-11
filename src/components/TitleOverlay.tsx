import React from 'react';
import { CAMPAIGN_LEVELS } from '../game/campaignData';
import { CHAPTER_ROMAN_NUMERALS } from '../game/campaignState';
import { useI18n } from '../game/i18nContext';
import { LevelId } from '../game/types';
import {
  AutoPlayIcon,
  ChaptersIcon,
  Cube3dIcon,
  MapIcon,
  MedalIcon,
  MusicIcon,
  SoundIcon,
  TitleEmblemSvg,
} from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { BrassRule, CornerBrackets, KeyCap, ViewfinderFrame } from './UiOrnament';

interface TitleOverlayProps {
  onStart: () => void;
  onStartAutoPlay?: () => void;
  onOpenChapterSelect: (initialLevel?: LevelId) => void;
  onOpenCampaignMap: () => void;
  hasSavedProgress?: boolean;
  onContinueSaved?: () => void;
  bgmEnabled?: boolean;
  sfxEnabled?: boolean;
  onToggleBgm?: () => void;
  onToggleSfx?: () => void;
  onOpenModelGallery?: () => void;
  onOpenAchievements?: () => void;
  unlockedAchievementsCount?: number;
  totalAchievementsCount?: number;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  onStart,
  onStartAutoPlay,
  onOpenChapterSelect,
  onOpenCampaignMap,
  hasSavedProgress = false,
  onContinueSaved,
  bgmEnabled = true,
  sfxEnabled = true,
  onToggleBgm,
  onToggleSfx,
  onOpenModelGallery,
  onOpenAchievements,
  unlockedAchievementsCount = 0,
  totalAchievementsCount = 84,
}) => {
  const { t, levelText, lang: language } = useI18n();
  const galleryLabel =
    language === 'en' ? '3D Gallery' : language === 'ja' ? '3D展覧室' : language === 'zh-Hans' ? '3D 模型展厅' : '3D 模型展廳';
  const medalsLabel =
    language === 'en'
      ? `Medals ${unlockedAchievementsCount}/${totalAchievementsCount}`
      : language === 'ja'
        ? `勲章 ${unlockedAchievementsCount}/${totalAchievementsCount}`
        : language === 'zh-Hans'
          ? `勋章 ${unlockedAchievementsCount}/${totalAchievementsCount}`
          : `勳章 ${unlockedAchievementsCount}/${totalAchievementsCount}`;

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 md:p-12 lg:p-14 pointer-events-none"
      style={{
        background:
          'linear-gradient(102deg, rgba(10,13,12,0.93) 0%, rgba(11,14,13,0.78) 38%, rgba(12,15,14,0.34) 68%, rgba(10,12,11,0.16) 100%)',
      }}
    >
      {/* Subtle perimeter architectural framing sightlines */}
      <ViewfinderFrame insetClass="inset-3 sm:inset-5" color="rgba(196, 166, 110, 0.28)" />

      {/* Top row: quiet unboxed archival metadata + language selector + independent BGM/SFX switches */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-display-serif text-xs sm:text-[13px] tracking-kicker text-[#cec5b1]">
          <span
            data-testid="title-version-badge"
            className="font-mono-tabular text-[10px] sm:text-[11px] px-2 py-0.5 bg-[#2a2115]/90 border border-[#c89d54]/75 text-[#f0ce84] tracking-[0.14em]"
          >
            v1.5.0 · DIRECTOR&apos;S CUT
          </span>
          <span>{t('title.metaRooms')}</span>
          <span aria-hidden="true" className="text-[#b38c4c] text-[10px]">◇</span>
          <span>{t('title.metaRelics')}</span>
          <span aria-hidden="true" className="text-[#b38c4c] text-[10px]">◇</span>
          <span>{t('title.metaEndings')}</span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pointer-events-auto shrink-0">
          <LanguageSwitcher />
          {onToggleBgm && (
            <button
              type="button"
              aria-pressed={bgmEnabled}
              aria-label={bgmEnabled ? t('title.bgmDisableAria') : t('title.bgmEnableAria')}
              title={bgmEnabled ? t('title.bgmOnTitle') : t('title.bgmOffTitle')}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleBgm();
              }}
              className={`relative min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2 ${
                bgmEnabled
                  ? 'archival-btn text-[#ebe4d4]'
                  : 'archival-well text-[#8d887c] hover:text-[#cbc4b4]'
              }`}
            >
              <MusicIcon muted={!bgmEnabled} />
              <span className="hidden md:inline whitespace-nowrap">
                {bgmEnabled ? t('title.bgmOn') : t('title.bgmOff')}
              </span>
              {bgmEnabled && (
                <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[2px] bg-[#cfa358]" />
              )}
            </button>
          )}
          {onToggleSfx && (
            <button
              type="button"
              aria-pressed={sfxEnabled}
              aria-label={sfxEnabled ? t('title.sfxDisableAria') : t('title.sfxEnableAria')}
              title={sfxEnabled ? t('title.sfxOnTitle') : t('title.sfxOffTitle')}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSfx();
              }}
              className={`relative min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2 ${
                sfxEnabled
                  ? 'archival-btn text-[#ebe4d4]'
                  : 'archival-well text-[#8d887c] hover:text-[#cbc4b4]'
              }`}
            >
              <SoundIcon muted={!sfxEnabled} />
              <span className="hidden md:inline whitespace-nowrap">
                {sfxEnabled ? t('title.sfxOn') : t('title.sfxOff')}
              </span>
              {sfxEnabled && (
                <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-[2px] bg-[#cfa358]" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main Title Emblem & Actions anchored over left calm negative space */}
      <div className="relative z-10 max-w-3xl flex flex-col items-start gap-4 sm:gap-5 pointer-events-auto">
        <TitleEmblemSvg className="w-[280px] sm:w-[375px] md:w-[430px] max-w-full h-auto drop-shadow-[0_14px_32px_rgba(0,0,0,0.82)]" />

        {/* Interactive 7-Chapter Engraved Progression Rule */}
        <div className="w-full max-w-[430px] flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono-tabular text-[11px] tracking-[0.2em] text-[#a5926c] px-0.5">
            {CAMPAIGN_LEVELS.map((lvl, idx) => {
              const roman = CHAPTER_ROMAN_NUMERALS[lvl.id];
              const locLvl = levelText(lvl.id);
              const isHidden = lvl.id === 'HIDDEN';
              return (
                <React.Fragment key={lvl.id}>
                  <button
                    type="button"
                    data-testid={`title-chapter-roman-${lvl.id}`}
                    title={`${roman} · ${locLvl.name}`}
                    aria-label={t('title.chapterRomanAria', {
                      roman,
                      level: locLvl.name,
                    })}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onOpenChapterSelect(lvl.id);
                    }}
                    className={`px-1.5 py-1 min-h-[28px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d9b26f] ${
                      isHidden
                        ? 'text-[#d0825b] hover:text-[#f2b38c]'
                        : 'text-[#baa47a] hover:text-[#f4dca2]'
                    }`}
                  >
                    {roman}
                  </button>
                  {idx < CAMPAIGN_LEVELS.length - 1 && (
                    <span aria-hidden="true" className="flex-1 h-px mx-1 bg-[#4a4334]/70" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <BrassRule compact />
        </div>

        <p className="text-[13.5px] sm:text-[15.5px] prose-archival text-[#dfd9ca] max-w-lg drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
          {t('title.synopsis')}
        </p>

        {/* Primary & Secondary Action Cluster */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStart();
            }}
            className="relative px-7 sm:px-9 py-3.5 min-h-[50px] archival-cta text-[#faf5ea] text-base font-medium tracking-cta cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2 whitespace-nowrap flex items-center gap-3"
          >
            <CornerBrackets size={8} color="#f5d9a4" inset={3} />
            <span>{t('title.startBtn')}</span>
            <KeyCap className="hidden sm:inline-flex bg-[#542815]/85 border-[#dfab80]/70 text-[#fae6c8]">
              ENTER
            </KeyCap>
          </button>

          {hasSavedProgress && onContinueSaved && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinueSaved();
              }}
              className="relative px-5 py-3.5 min-h-[50px] archival-btn text-[#efe9dc] text-sm tracking-cta cursor-pointer whitespace-nowrap"
            >
              <CornerBrackets size={7} color="#8c948b" inset={3} />
              {t('title.continueBtn')}
            </button>
          )}

          <button
            type="button"
            data-testid="title-chapter-select-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenChapterSelect();
            }}
            className="relative px-5 py-3.5 min-h-[50px] archival-btn-brass text-[#faf0d9] text-sm tracking-cta flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <CornerBrackets size={7} color="#dfb66b" inset={3} />
            <ChaptersIcon className="w-4 h-4 text-[#e5be70]" />
            <span>{t('title.chapterSelectBtn')}</span>
          </button>

          {onStartAutoPlay && (
            <button
              type="button"
              data-testid="title-autoplay-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onStartAutoPlay();
              }}
              className="relative px-5 py-3.5 min-h-[50px] bg-gradient-to-b from-[#1e3127] to-[#15231b] hover:from-[#263e31] hover:to-[#1b2d23] text-[#e6f3ea] border border-[#5f8d72]/80 shadow-[inset_0_1px_0_rgba(182,235,198,0.18),0_6px_16px_rgba(0,0,0,0.45)] text-sm tracking-cta flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <AutoPlayIcon />
              <span>{t('title.autoPlayBtn')}</span>
            </button>
          )}

          <button
            type="button"
            data-campaign-map="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCampaignMap();
            }}
            className="relative px-5 py-3.5 min-h-[50px] archival-btn text-[#e0d9c8] text-sm tracking-cta flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <MapIcon className="w-4 h-4 text-[#d1a95e]" />
            <span>{t('title.mapBtn')}</span>
          </button>

          {onOpenModelGallery && (
            <button
              type="button"
              data-testid="title-model-gallery-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModelGallery();
              }}
              className="relative px-4 py-3.5 min-h-[50px] archival-btn text-[#d8e6ef] text-sm tracking-cta flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Cube3dIcon className="w-4 h-4 text-[#9cc6e0]" />
              <span>{galleryLabel}</span>
            </button>
          )}

          {onOpenAchievements && (
            <button
              type="button"
              data-testid="title-achievements-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenAchievements();
              }}
              className="relative px-4 py-3.5 min-h-[50px] archival-btn text-[#f0e4ca] text-sm tracking-cta flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <MedalIcon className="w-4 h-4 text-[#e5be70]" />
              <span className="font-mono-tabular">{medalsLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Flat borderless single-line control hint in bottom safe margin */}
      <div className="relative z-10 flex items-center justify-between gap-4 border-t border-[#3b372e]/55 pt-3 text-[11px] sm:text-xs text-[#b5afa0] tracking-kicker leading-relaxed">
        <span className="hidden sm:inline">{t('title.controlsDesktop')}</span>
        <span className="sm:hidden">{t('title.controlsMobile')}</span>
      </div>
    </div>
  );
};
