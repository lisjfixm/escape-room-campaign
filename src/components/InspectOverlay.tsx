import React, { useEffect, useRef } from 'react';
import { InspectViewState } from '../engine/PrisonEngine';
import { useI18n } from '../game/i18nContext';
import { BackArrowIcon, CheckSealIcon, ZoomInIcon, ZoomOutIcon } from './Icons';
import { BrassRule, CornerBrackets, KeyCap, ViewfinderFrame } from './UiOrnament';

interface InspectOverlayProps {
  inspectView: InspectViewState;
  onExitInspect: () => void;
  onZoom?: (deltaFov: number) => void;
}

export const InspectOverlay: React.FC<InspectOverlayProps> = ({
  inspectView,
  onExitInspect,
  onZoom,
}) => {
  const { t, localizeText } = useI18n();
  const { mode, spec } = inspectView;
  const isLeaving = mode === 'exiting';
  const pinchDistRef = useRef<number | null>(null);
  const returnBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchDistRef.current !== null && onZoom) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const nextDist = Math.hypot(dx, dy);
      const diff = nextDist - pinchDistRef.current;
      if (Math.abs(diff) > 3) {
        onZoom(-diff * 0.08);
        pinchDistRef.current = nextDist;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchDistRef.current = null;
    }
  };

  const handleTouchCancel = () => {
    pinchDistRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!onZoom) return;
    onZoom(e.deltaY > 0 ? 3 : -3);
  };

  // Record the element that opened the overlay so focus can be restored to it
  // on unmount (mirrors useModalFocusTrap's previouslyFocused handling).
  useEffect(() => {
    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      const opener = openerRef.current;
      if (opener && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
      openerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isLeaving) returnBtnRef.current?.focus({ preventScroll: true });
  }, [isLeaving]);

  useEffect(() => {
    if (!onZoom) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
        e.preventDefault();
        onZoom(-4);
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        onZoom(4);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onZoom]);

  return (
    <div
      role="region"
      aria-label={localizeText(spec.label)}
      data-testid="inspect-overlay"
      data-inspect-id={spec.id}
      data-inspect-mode={mode}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      onWheel={handleWheel}
      className={`fixed inset-0 z-20 pointer-events-auto select-none touch-none transition-opacity duration-300 ${
        isLeaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Soft edge-only radial vignette — center 85% stays completely clear for 3D inspection */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 56%, rgba(6, 9, 8, 0.78) 100%)',
        }}
      />

      {/* Precision Optical Loupe Corner Registration Sightlines */}
      <ViewfinderFrame insetClass="inset-3 sm:inset-5" color="rgba(214, 178, 108, 0.45)" />

      {/* Top-Left Machined Zoom Controls */}
      {onZoom && (
        <div className="fixed top-4 left-4 sm:top-6 sm:left-7 flex items-center archival-plate divide-x divide-[#323834] pointer-events-auto">
          <button
            type="button"
            aria-label={t('inspect.zoomInAria')}
            title={t('inspect.zoomInTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onZoom(-5);
            }}
            className="min-w-[44px] min-h-[44px] px-3.5 flex items-center justify-center gap-1.5 hover:bg-[#242c28] text-[#efe8d8] text-xs cursor-pointer transition-colors"
          >
            <ZoomInIcon className="w-4 h-4 text-[#dfc07a]" />
            <span className="hidden sm:inline">{t('inspect.zoomIn')}</span>
          </button>
          <button
            type="button"
            aria-label={t('inspect.zoomOutAria')}
            title={t('inspect.zoomOutTitle')}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onZoom(5);
            }}
            className="min-w-[44px] min-h-[44px] px-3.5 flex items-center justify-center gap-1.5 hover:bg-[#242c28] text-[#efe8d8] text-xs cursor-pointer transition-colors"
          >
            <ZoomOutIcon className="w-4 h-4 text-[#dfc07a]" />
            <span className="hidden sm:inline">{t('inspect.zoomOut')}</span>
          </button>
        </div>
      )}

      {/* Top-Right Prominent Brass-Framed Return Button */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-7 pointer-events-auto">
        <button
          ref={returnBtnRef}
          type="button"
          data-testid="inspect-return-btn"
          aria-label={t('inspect.returnAria')}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            onExitInspect();
          }}
          className="relative min-h-[44px] px-4 sm:px-5 flex items-center gap-2.5 archival-plate-brass hover:brightness-110 active:translate-y-[1px] text-[#f5eedc] text-sm font-medium tracking-cta cursor-pointer transition-all"
        >
          <CornerBrackets size={7} color="#e5be72" inset={2} />
          <BackArrowIcon className="w-4 h-4 shrink-0 text-[#e0b86e]" />
          <span>{t('inspect.returnBtn')}</span>
          <span className="hidden sm:inline-flex">
            <KeyCap>ESC</KeyCap>
          </span>
        </button>
      </div>

      {/* Unobtrusive Bottom Museum Specimen Caption Plaque */}
      <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 w-[min(650px,calc(100vw-32px))] flex justify-center pointer-events-none">
        <div className="relative archival-plate px-5 py-3 text-center w-full max-w-xl">
          <CornerBrackets size={8} color="#b89254" inset={2} />
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <span className="font-display-serif text-sm sm:text-[15px] font-semibold text-[#f4eee0]">
              {localizeText(spec.label)}
            </span>
            {spec.recordClueId && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#e0b86c] border-l border-[#424943] pl-2.5">
                <CheckSealIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{t('inspect.recordedBadge')}</span>
              </span>
            )}
          </div>
          {spec.caption && (
            <>
              <BrassRule compact className="my-1.5 max-w-[160px] mx-auto" />
              <p className="text-xs text-[#d4cec0] prose-archival">
                {localizeText(spec.caption)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
