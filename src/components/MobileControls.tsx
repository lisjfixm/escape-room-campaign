import React, { useEffect, useRef, useState } from 'react';
import { EngineHoverInfo } from '../engine/PrisonEngine';

export function useIsMobileControlMode(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 900px), (pointer: coarse)');
    const update = () => setIsMobile(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return isMobile;
}

interface MobileControlsProps {
  hoverTarget: EngineHoverInfo | null;
  dockCollapsed: boolean;
  hasSelectedItem: boolean;
  disabled: boolean;
  isHidingInCloset: boolean;
  onVirtualMove: (forward: number, strafe: number) => void;
  onInteractCenter: () => void;
  onInspectCenter: () => void;
  onLeaveCloset: () => void;
}

const STICK_MAX_OFFSET = 34;

export const MobileControls: React.FC<MobileControlsProps> = ({
  hoverTarget,
  dockCollapsed,
  hasSelectedItem,
  disabled,
  isHidingInCloset,
  onVirtualMove,
  onInteractCenter,
  onInspectCenter,
  onLeaveCloset,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  // Release joystick cleanly whenever disabled (modal open / paused / closet)
  useEffect(() => {
    if (disabled || isHidingInCloset) {
      activePointerRef.current = null;
      setKnobPos({ x: 0, y: 0 });
      setDragging(false);
      onVirtualMove(0, 0);
    }
  }, [disabled, isHidingInCloset, onVirtualMove]);

  // Ensure unmount stops movement
  useEffect(() => {
    return () => {
      onVirtualMove(0, 0);
    };
  }, [onVirtualMove]);

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > STICK_MAX_OFFSET) {
      dx = (dx / dist) * STICK_MAX_OFFSET;
      dy = (dy / dist) * STICK_MAX_OFFSET;
    }
    setKnobPos({ x: dx, y: dy });

    const normX = dx / STICK_MAX_OFFSET;
    const normY = -dy / STICK_MAX_OFFSET; // up on screen = forward (+1)
    const deadzone = 0.14;
    const mag = Math.hypot(normX, normY);
    if (mag < deadzone) {
      onVirtualMove(0, 0);
    } else {
      onVirtualMove(normY, normX);
    }
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setDragging(false);
    setKnobPos({ x: 0, y: 0 });
    onVirtualMove(0, 0);
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || isHidingInCloset) return;
    e.stopPropagation();
    if (activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateStickFromClient(e.clientX, e.clientY);
  };

  const handleStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.stopPropagation();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    resetStick();
  };

  if (disabled) return null;

  const bottomOffsetClass = dockCollapsed
    ? 'bottom-[44px]'
    : hasSelectedItem
      ? 'bottom-[134px]'
      : 'bottom-[104px]';

  return (
    <>
      {/* LEFT VIRTUAL THUMBSTICK (Multi-touch isolated via touch-none & pointer capture) */}
      <div
        className={`fixed left-4 ${bottomOffsetClass} z-10 pointer-events-auto transition-all duration-200`}
      >
        <div
          ref={padRef}
          role="application"
          aria-label="虛擬移動搖桿"
          data-testid="mobile-joystick"
          onPointerDown={handleStickDown}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickUp}
          onPointerCancel={handleStickUp}
          className={`relative w-[108px] h-[108px] rounded-full touch-none select-none flex items-center justify-center border transition-colors ${
            isHidingInCloset
              ? 'opacity-35 bg-[#121614]/65 border-[#383e3a]'
              : dragging
                ? 'bg-[#141917]/82 border-[#b89254]'
                : 'bg-[#121614]/72 border-[#484f4a]'
          }`}
        >
          {/* Subtle inner guide ring + 4 directional SVG ticks */}
          <svg
            viewBox="0 0 108 108"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="54"
              cy="54"
              r="34"
              fill="none"
              stroke="rgba(182, 174, 156, 0.2)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <path d="M54 11 L49 18 L59 18 Z" fill="rgba(196, 188, 168, 0.42)" />
            <path d="M54 97 L49 90 L59 90 Z" fill="rgba(196, 188, 168, 0.42)" />
            <path d="M11 54 L18 49 L18 59 Z" fill="rgba(196, 188, 168, 0.42)" />
            <path d="M97 54 L90 49 L90 59 Z" fill="rgba(196, 188, 168, 0.42)" />
          </svg>

          {/* Draggable oxidized-brass thumb knob */}
          <div
            className={`w-11 h-11 rounded-full border pointer-events-none flex items-center justify-center shadow-lg ${
              dragging
                ? 'bg-[#6e482b] border-[#d6aa63]'
                : 'bg-[#262c28] border-[#6a685b]'
            }`}
            style={{
              transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
            }}
          >
            <div className="w-3 h-3 rounded-full border border-[#c7b38a]/50" />
          </div>
        </div>
      </div>

      {/* RIGHT CONTEXTUAL INTERACTION BUTTON */}
      <div
        className={`fixed right-4 ${bottomOffsetClass} z-10 pointer-events-auto flex flex-col items-end gap-2 transition-all duration-200`}
      >
        {isHidingInCloset ? (
          <button
            type="button"
            data-testid="mobile-leave-closet"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onLeaveCloset();
            }}
            className="h-[58px] px-4 flex items-center gap-2 bg-[#2d3b34]/94 active:bg-[#3e5047] border border-[#6e877a] text-[#ebf1ed] text-xs font-medium tracking-wider touch-none cursor-pointer shadow-lg"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            <span>走出壁櫥</span>
          </button>
        ) : (
          <>
            {hoverTarget?.kind === 'dual' && (
              <button
                type="button"
                data-testid="mobile-inspect-btn"
                aria-label={`查看細節：${hoverTarget.label}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onInspectCenter();
                }}
                className="min-h-[44px] min-w-[44px] px-3.5 flex items-center gap-1.5 bg-[#19201d]/92 active:bg-[#2a3530] border border-[#8e7448] text-[#e8dcc4] text-xs font-medium tracking-wider touch-none cursor-pointer shadow-md"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-[#d8b06c]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                <span>查看細節</span>
              </button>
            )}
            <button
              type="button"
              data-testid="mobile-interact-btn"
              aria-label={
                hoverTarget
                  ? `${hoverTarget.kind === 'inspect' ? '檢視' : '互動'}：${hoverTarget.label}`
                  : '調查中央目標'
              }
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                e.currentTarget.blur();
                onInteractCenter();
              }}
              className={`min-w-[78px] max-w-[144px] h-[60px] px-3.5 flex flex-col items-center justify-center gap-0.5 border touch-none cursor-pointer transition-colors shadow-lg ${
                hoverTarget
                  ? 'bg-[#7d472a]/94 active:bg-[#995936] border-[#d6a660] text-[#faf1df]'
                  : 'bg-[#161b18]/86 active:bg-[#252d29] border-[#4b524d] text-[#c7c2b6]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </svg>
                <span className="text-xs font-semibold tracking-wider">
                  {hoverTarget ? (hoverTarget.kind === 'inspect' ? '檢視' : '互動') : '調查'}
                </span>
              </div>
              {hoverTarget && (
                <span className="text-[10px] text-[#f0d8a8] max-w-[120px] truncate leading-tight">
                  {hoverTarget.label}
                </span>
              )}
            </button>
          </>
        )}
      </div>
    </>
  );
};
