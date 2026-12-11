import React, { useEffect, useState } from 'react';
import { useI18n } from '../game/i18nContext';
import type { VisualFilterPreset } from '../game/playerMechanics';
import { CameraIcon, GridOverlayIcon } from './Icons';
import { CornerBrackets, KeyCap } from './UiOrnament';

interface PhotoModeOverlayProps {
  open: boolean;
  initialFov: number;
  visualFilter: VisualFilterPreset;
  onChangeFilter: (preset: VisualFilterPreset) => void;
  onChangeFov: (fov: number) => void;
  onCapture: (opts?: { includeWatermark?: boolean }) => boolean;
  onClose: () => void;
}

export const PhotoModeOverlay: React.FC<PhotoModeOverlayProps> = ({
  open,
  initialFov,
  visualFilter,
  onChangeFilter,
  onChangeFov,
  onCapture,
  onClose,
}) => {
  const { lang: language } = useI18n();
  const [fov, setFov] = useState(initialFov);
  const [vignette, setVignette] = useState(true);
  const [ruleOfThirds, setRuleOfThirds] = useState(false);
  const [includeWatermark, setIncludeWatermark] = useState(true);
  const [flash, setFlash] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (open) {
      setFov(initialFov);
      setSavedNotice(false);
    }
  }, [open, initialFov]);

  if (!open) return null;

  const labels =
    language === 'en'
      ? {
          title: 'PHOTO MODE',
          lens: 'Lens FOV',
          vignette: 'Vignette',
          grid: '3x3 Grid',
          capture: 'Capture PNG',
          exit: 'Exit',
          saved: 'Photograph saved!',
          filters: { standard: 'Standard', noir: 'Noir', phosphor: 'CRT', sepia: 'Sepia' },
        }
      : language === 'ja'
        ? {
            title: 'フォトモード',
            lens: '画角 FOV',
            vignette: '周辺減光',
            grid: '三分割線',
            capture: 'PNG撮影',
            exit: '終了',
            saved: '写真を保存しました',
            filters: { standard: '標準', noir: 'ノワール', phosphor: '蛍光CRT', sepia: 'セピア' },
          }
        : language === 'zh-Hans'
          ? {
              title: '现场存证摄影模式',
              lens: '镜头焦距',
              vignette: '底片暗角',
              grid: '三分构图',
              capture: '拍摄 PNG',
              exit: '退出',
              saved: '已导出 PNG 照片',
              filters: { standard: '标准', noir: '银盐黑白', phosphor: '荧光绿', sepia: '档案棕褐' },
            }
          : {
              title: '現場存證攝影模式',
              lens: '鏡頭焦距',
              vignette: '底片暗角',
              grid: '三分構圖',
              capture: '拍攝 PNG',
              exit: '退出',
              saved: '已匯出 PNG 照片',
              filters: { standard: '標準', noir: '銀鹽黑白', phosphor: '螢光綠', sepia: '檔案棕褐' },
            };

  const handleCapture = () => {
    const ok = onCapture({ includeWatermark });
    if (ok) {
      setFlash(true);
      setSavedNotice(true);
      window.setTimeout(() => setFlash(false), 180);
      window.setTimeout(() => setSavedNotice(false), 2400);
    }
  };

  const filterKeys: VisualFilterPreset[] = ['standard', 'noir', 'phosphor', 'sepia'];

  return (
    <div className="fixed inset-0 z-30 pointer-events-none select-none">
      {vignette && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none"
          style={{ boxShadow: 'inset 0 0 140px rgba(0, 0, 0, 0.78)' }}
        />
      )}

      {/* Subtle viewfinder frame */}
      <div className="fixed inset-5 border border-[#c8a35c]/25 pointer-events-none" />

      {/* Optional Rule-of-Thirds composition grid */}
      {ruleOfThirds && (
        <div aria-hidden="true" className="fixed inset-5 pointer-events-none">
          <div className="absolute top-0 bottom-0 left-1/3 w-px bg-[#e2ba6d]/25" />
          <div className="absolute top-0 bottom-0 left-2/3 w-px bg-[#e2ba6d]/25" />
          <div className="absolute left-0 right-0 top-1/3 h-px bg-[#e2ba6d]/25" />
          <div className="absolute left-0 right-0 top-2/3 h-px bg-[#e2ba6d]/25" />
        </div>
      )}

      {/* Camera shutter flash */}
      {flash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[#fff8e8]/70 pointer-events-none transition-opacity duration-150"
        />
      )}

      {/* Compact bottom floating camera control bar */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[min(780px,calc(100vw-24px))] archival-plate px-4 py-3 pointer-events-auto flex flex-col gap-2.5 text-xs text-[#eee8da]"
      >
        <CornerBrackets size={8} color="#cfa358" inset={2} />

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <CameraIcon className="w-4 h-4 text-[#e5be70]" />
            <span className="font-mono-tabular tracking-kicker text-[#e5be70] font-semibold">
              {labels.title}
            </span>
            {savedNotice && (
              <span className="text-[11px] text-[#8fd4a4] font-medium ml-1">{labels.saved}</span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="photo-fov-slider" className="text-[#cfc9bb] whitespace-nowrap">
              {labels.lens} <span className="font-mono-tabular text-[#e5be70]">{fov}°</span>
            </label>
            <input
              id="photo-fov-slider"
              type="range"
              min={30}
              max={90}
              value={fov}
              onChange={(e) => {
                const v = Number(e.target.value);
                setFov(v);
                onChangeFov(v);
              }}
              className="w-24 sm:w-28 archival-range cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRuleOfThirds((v) => !v)}
              className={`px-2 py-1.5 text-[11px] cursor-pointer border transition-colors flex items-center gap-1 ${
                ruleOfThirds ? 'archival-btn-brass text-[#faf0d9]' : 'archival-btn text-[#a5a094]'
              }`}
            >
              <GridOverlayIcon className="w-3.5 h-3.5" />
              <span>{labels.grid}</span>
            </button>
            <button
              type="button"
              onClick={() => setIncludeWatermark((v) => !v)}
              className={`px-2.5 py-1.5 text-xs border cursor-pointer transition-colors ${
                includeWatermark
                  ? 'archival-btn-brass text-[#faf1dc]'
                  : 'archival-btn text-[#9e998d]'
              }`}
            >
              {language === 'en' ? 'Stamp' : language === 'ja' ? '日付印' : language === 'zh-Hans' ? '档案印记' : '檔案印記'}
            </button>
            <button
              type="button"
              onClick={() => setVignette((v) => !v)}
              className={`px-2 py-1.5 text-[11px] cursor-pointer border transition-colors ${
                vignette ? 'archival-btn-brass text-[#faf0d9]' : 'archival-btn text-[#a5a094]'
              }`}
            >
              {labels.vignette}
            </button>
            <button
              type="button"
              data-testid="photo-capture-btn"
              onClick={handleCapture}
              className="px-3 py-1.5 archival-cta text-[#fff7ea] text-[11px] font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <CameraIcon className="w-3.5 h-3.5" />
              <span>{labels.capture}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 archival-btn text-[11px] text-[#e0d9c8] cursor-pointer flex items-center gap-1"
            >
              <span>{labels.exit}</span>
              <KeyCap>ESC</KeyCap>
            </button>
          </div>
        </div>

        {/* Compact Film Grade Filter Selector */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#2d3430]">
          {filterKeys.map((fk) => (
            <button
              key={fk}
              type="button"
              onClick={() => onChangeFilter(fk)}
              className={`px-2.5 py-1 text-[11px] cursor-pointer border transition-colors ${
                visualFilter === fk
                  ? 'archival-btn-brass text-[#faf0d9]'
                  : 'bg-[#121614] border-[#2e3531] text-[#9b9689] hover:text-[#e6dfd0]'
              }`}
            >
              {labels.filters[fk]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
