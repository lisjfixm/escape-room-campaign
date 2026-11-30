import React, { useRef } from 'react';
import { InspectViewState } from '../engine/PrisonEngine';
import { ZoomInIcon, ZoomOutIcon } from './Icons';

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
  const { mode, spec } = inspectView;
  const isLeaving = mode === 'exiting';
  const pinchDistRef = useRef<number | null>(null);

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
        // Pinch out -> zoom in (smaller FOV); pinch in -> zoom out (larger FOV)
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

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!onZoom) return;
    onZoom(e.deltaY > 0 ? 3 : -3);
  };

  return (
    <div
      data-testid="inspect-overlay"
      data-inspect-id={spec.id}
      data-inspect-mode={mode}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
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
            'radial-gradient(ellipse at center, transparent 54%, rgba(6, 9, 8, 0.76) 100%)',
        }}
      />

      {/* Top-Left Zoom Controls (touch-friendly >=44px + wheel/pinch support) */}
      {onZoom && (
        <div className="fixed top-3.5 left-3.5 sm:top-5 sm:left-6 flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            aria-label="放大檢視"
            title="放大檢視（滾輪或雙指縮放）"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onZoom(-5);
            }}
            className="min-w-[44px] min-h-[44px] px-3 flex items-center justify-center gap-1.5 bg-[#141816]/94 hover:bg-[#242c28] border border-[#565e59] text-[#ebe5d6] text-xs cursor-pointer shadow-lg transition-colors"
          >
            <ZoomInIcon />
            <span className="hidden sm:inline">放大</span>
          </button>
          <button
            type="button"
            aria-label="縮小檢視"
            title="縮小檢視"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onZoom(5);
            }}
            className="min-w-[44px] min-h-[44px] px-3 flex items-center justify-center gap-1.5 bg-[#141816]/94 hover:bg-[#242c28] border border-[#565e59] text-[#ebe5d6] text-xs cursor-pointer shadow-lg transition-colors"
          >
            <ZoomOutIcon />
            <span className="hidden sm:inline">縮小</span>
          </button>
        </div>
      )}

      {/* Top-Right Prominent Return Button (Mobile & Desktop touch-friendly >=44px) */}
      <div className="fixed top-3.5 right-3.5 sm:top-5 sm:right-6 pointer-events-auto">
        <button
          type="button"
          data-testid="inspect-return-btn"
          aria-label="返回原視角"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            onExitInspect();
          }}
          className="min-h-[44px] px-4 sm:px-5 flex items-center gap-2 bg-[#141816]/94 hover:bg-[#242c28] active:bg-[#2f3a34] border border-[#b69259] text-[#f2ead8] text-sm font-medium tracking-wider cursor-pointer shadow-lg transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 shrink-0 text-[#d9b270]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>返回</span>
          <span className="hidden sm:inline font-mono-tabular text-[11px] text-[#a79c84] ml-0.5">
            [ESC]
          </span>
        </button>
      </div>

      {/* Unobtrusive Bottom Caption Strip (never blocks the inspected object) */}
      <div className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 w-[min(640px,calc(100vw-28px))] flex justify-center pointer-events-none">
        <div className="bg-[#111513]/92 border border-[#444a45] px-4 py-2.5 text-center shadow-lg">
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <span className="font-display-serif text-sm font-semibold text-[#ede6d6] tracking-wider">
              {spec.label}
            </span>
            {spec.recordClueId && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#d6ad67] border-l border-[#3e4540] pl-2.5">
                <svg
                  viewBox="0 0 16 16"
                  className="w-3.5 h-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
                <span>已記錄至線索筆記</span>
              </span>
            )}
          </div>
          {spec.caption && (
            <p className="mt-1 text-xs text-[#c7c2b4] leading-relaxed">
              {spec.caption}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
