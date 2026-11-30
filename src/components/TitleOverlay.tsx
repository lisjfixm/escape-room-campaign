import React from 'react';
import { MapIcon, MusicIcon, SoundIcon, TitleEmblemSvg } from './Icons';

interface TitleOverlayProps {
  onStart: () => void;
  onOpenCampaignMap: () => void;
  hasSavedProgress?: boolean;
  onContinueSaved?: () => void;
  bgmEnabled?: boolean;
  sfxEnabled?: boolean;
  onToggleBgm?: () => void;
  onToggleSfx?: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  onStart,
  onOpenCampaignMap,
  hasSavedProgress = false,
  onContinueSaved,
  bgmEnabled = true,
  sfxEnabled = true,
  onToggleBgm,
  onToggleSfx,
}) => {
  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 md:p-14 pointer-events-none"
      style={{
        background:
          'linear-gradient(100deg, rgba(12,15,14,0.90) 0%, rgba(12,15,14,0.62) 50%, rgba(12,15,14,0.18) 100%)',
      }}
    >
      {/* Top row: quiet edition metadata + independent BGM/SFX quick switches */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs tracking-[0.14em] sm:tracking-[0.2em] text-[#b4aea0]">
          <span>七章四十七房全戰役</span>
          <span aria-hidden="true">·</span>
          <span>六枚隱藏收集品</span>
          <span aria-hidden="true">·</span>
          <span>雙重結局</span>
        </div>

        {(onToggleBgm || onToggleSfx) && (
          <div className="flex items-center gap-2 pointer-events-auto shrink-0">
            {onToggleBgm && (
              <button
                type="button"
                aria-label={bgmEnabled ? '關閉配樂' : '開啟配樂'}
                title={bgmEnabled ? '配樂：開啟' : '配樂：關閉'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleBgm();
                }}
                className={`min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 border text-xs cursor-pointer transition-colors ${
                  bgmEnabled
                    ? 'bg-[#171c1a]/92 border-[#59615c] text-[#e2dcd0] hover:bg-[#232b27]'
                    : 'bg-[#121514]/88 border-[#3b3f3c] text-[#8d887c] hover:bg-[#1e2321]'
                }`}
              >
                <MusicIcon muted={!bgmEnabled} />
                <span className="hidden sm:inline">{bgmEnabled ? '配樂開' : '配樂關'}</span>
              </button>
            )}
            {onToggleSfx && (
              <button
                type="button"
                aria-label={sfxEnabled ? '關閉音效' : '開啟音效'}
                title={sfxEnabled ? '音效：開啟' : '音效：關閉'}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleSfx();
                }}
                className={`min-w-[44px] min-h-[44px] px-2.5 flex items-center justify-center gap-1.5 border text-xs cursor-pointer transition-colors ${
                  sfxEnabled
                    ? 'bg-[#171c1a]/92 border-[#59615c] text-[#e2dcd0] hover:bg-[#232b27]'
                    : 'bg-[#121514]/88 border-[#3b3f3c] text-[#8d887c] hover:bg-[#1e2321]'
                }`}
              >
                <SoundIcon muted={!sfxEnabled} />
                <span className="hidden sm:inline">{sfxEnabled ? '音效開' : '音效關'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Title Emblem & Actions anchored over left negative space */}
      <div className="max-w-lg flex flex-col items-start gap-4 sm:gap-6 pointer-events-auto">
        <TitleEmblemSvg className="w-[260px] sm:w-[350px] md:w-[400px] max-w-full h-auto drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)]" />

        <p className="text-xs sm:text-sm leading-relaxed text-[#cac5b8] max-w-md">
          從廢棄監獄單人牢房甦醒，穿越地下排水網、廢棄小鎮、警署大樓、貨運列車與碼頭倉庫共四十七座獨立寫實空間。蒐集六枚遺落證物，開啟隱藏檔案室揭開 1984 封鎖真相。
        </p>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStart();
            }}
            className="px-7 sm:px-8 py-3.5 min-h-[48px] bg-[#8f4c2f] hover:bg-[#a65a38] active:bg-[#773e25] text-[#f2eee4] border border-[#c7865e]/55 text-base font-medium tracking-[0.18em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2 whitespace-nowrap"
          >
            開始逃脫
          </button>

          {hasSavedProgress && onContinueSaved && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinueSaved();
              }}
              className="px-5 py-3.5 min-h-[48px] bg-[#2a312d]/95 hover:bg-[#38413c] text-[#e8e2d4] border border-[#6e7a72]/60 text-sm tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap"
            >
              繼續先前進度
            </button>
          )}

          <button
            type="button"
            data-campaign-map="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenCampaignMap();
            }}
            className="px-5 py-3.5 min-h-[48px] bg-[#171c1a]/92 hover:bg-[#232a27] text-[#d6d0c2] border border-[#545a55] text-sm tracking-[0.12em] flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapIcon />
            <span>戰役章節地圖</span>
          </button>
        </div>
      </div>

      {/* Flat borderless single-line control hint in bottom safe margin */}
      <div className="text-[11px] sm:text-xs text-[#a5a094] tracking-wider leading-relaxed">
        <span className="hidden sm:inline">
          WASD 移動 · 拖曳滑鼠轉動視角 · 點擊或 E 鍵互動 · V 鍵近距檢視 · J 鍵戰役地圖與筆記 · P 鍵暫停與設定
        </span>
        <span className="sm:hidden">
          左下搖桿移動 · 滑動畫面轉動視角 · 點擊物件或右下按鈕互動
        </span>
      </div>
    </div>
  );
};
