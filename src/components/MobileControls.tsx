import React, { useEffect, useRef, useState } from 'react';
import { EngineHoverInfo } from '../engine/PrisonEngine';
import { useI18n } from '../game/i18nContext';
import { ExitDoorIcon, MagnifierIcon, TargetReticleIcon } from './Icons';
import { CornerBrackets } from './UiOrnament';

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

function triggerHaptic(durationMs = 10): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore on browsers without vibration permission
  }
}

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
  const { t, localizeText } = useI18n();
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (disabled || isHidingInCloset) {
      activePointerRef.current = null;
      setKnobPos({ x: 0, y: 0 });
      setDragging(false);
      onVirtualMove(0, 0);
    }
  }, [disabled, isHidingInCloset, onVirtualMove]);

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
    const normY = -dy / STICK_MAX_OFFSET;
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

  const setVector = (nx: number, ny: number) => {
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));
    setKnobPos({ x: clampedX * STICK_MAX_OFFSET, y: -clampedY * STICK_MAX_OFFSET });
    const mag = Math.hypot(clampedX, clampedY);
    const deadzone = 0.14;
    if (mag < deadzone) {
      onVirtualMove(0, 0);
    } else {
      onVirtualMove(clampedY, clampedX);
    }
  };

  const handleStickKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || isHidingInCloset) return;
    const step = 0.28;
    let nx = 0;
    let ny = 0;
    if (e.key === 'ArrowUp') ny = 1;
    else if (e.key === 'ArrowDown') ny = -1;
    else if (e.key === 'ArrowLeft') nx = -1;
    else if (e.key === 'ArrowRight') nx = 1;
    else return;
    e.preventDefault();
    setDragging(true);
    setVector(nx * step, ny * step);
  };

  const handleStickKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    resetStick();
  };

  const handleStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || isHidingInCloset) return;
    e.stopPropagation();
    if (activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    setDragging(true);
    triggerHaptic(6);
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
    e.stopPropagation();
    const activeId = activePointerRef.current;
    if (activeId !== null && activeId === e.pointerId) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
    }
    resetStick();
  };

  if (disabled) return null;

  const bottomOffsetClass = dockCollapsed
    ? 'bottom-[44px]'
    : hasSelectedItem
      ? 'bottom-[138px]'
      : 'bottom-[108px]';

  return (
    <>
      {/* LEFT VIRTUAL BRASS-COMPASS THUMBSTICK */}
      <div
        className={`fixed left-4 ${bottomOffsetClass} z-10 pointer-events-auto transition-all duration-200`}
      >
        <div
          ref={padRef}
          role="application"
          aria-label={t('mobile.joystickAria')}
          data-testid="mobile-joystick"
          tabIndex={0}
          onPointerDown={handleStickDown}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickUp}
          onPointerCancel={handleStickUp}
          onPointerLeave={handleStickUp}
          onLostPointerCapture={handleStickUp}
          onKeyDown={handleStickKeyDown}
          onKeyUp={handleStickKeyUp}
          onBlur={resetStick}
          className={`relative w-[112px] h-[112px] rounded-full touch-none select-none flex items-center justify-center border shadow-[inset_0_4px_14px_rgba(0,0,0,0.72),0_10px_24px_rgba(0,0,0,0.52)] transition-colors focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2 ${
            isHidingInCloset
              ? 'opacity-35 bg-[#111513]/70 border-[#383e3a]'
              : dragging
                ? 'bg-[#141917]/88 border-[#cfa359]'
                : 'bg-[#111513]/80 border-[#585446]'
          }`}
        >
          {/* Engraved Brass Compass Dial Ring & 8 Graduation Ticks */}
          <svg
            viewBox="0 0 112 112"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="56"
              cy="56"
              r="49"
              fill="none"
              stroke="rgba(184, 146, 84, 0.25)"
              strokeWidth="1"
            />
            <circle
              cx="56"
              cy="56"
              r="34"
              fill="none"
              stroke="rgba(196, 178, 138, 0.24)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            {[45, 135, 225, 315].map((deg) => (
              <line
                key={deg}
                x1="56"
                y1="9"
                x2="56"
                y2="14"
                stroke="rgba(184, 146, 84, 0.45)"
                strokeWidth="1.2"
                transform={`rotate(${deg} 56 56)`}
              />
            ))}
            <path d="M56 10 L51.5 17.5 L60.5 17.5 Z" fill="rgba(218, 184, 118, 0.56)" />
            <path d="M56 102 L51.5 94.5 L60.5 94.5 Z" fill="rgba(218, 184, 118, 0.42)" />
            <path d="M10 56 L17.5 51.5 L17.5 60.5 Z" fill="rgba(218, 184, 118, 0.42)" />
            <path d="M102 56 L94.5 51.5 L94.5 60.5 Z" fill="rgba(218, 184, 118, 0.42)" />
          </svg>

          {/* Machined Knurled Brass Thumb Cap */}
          <div
            className={`w-11 h-11 rounded-full border pointer-events-none flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,235,190,0.28),0_4px_12px_rgba(0,0,0,0.65)] ${
              dragging
                ? 'bg-gradient-to-b from-[#8f5634] to-[#5d351d] border-[#e6be74]'
                : 'bg-gradient-to-b from-[#343b36] to-[#1e2320] border-[#7e7259]'
            }`}
            style={{
              transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
            }}
          >
            <div className="w-4 h-4 rounded-full border border-[#d6bc84]/55 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[#e6cb90]/75" />
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT CONTEXTUAL INTERACTION CONTROLS */}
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
              triggerHaptic(10);
              onLeaveCloset();
            }}
            className="relative h-[58px] px-4 flex items-center gap-2 archival-plate text-[#ebf1ed] text-xs font-medium tracking-wider touch-none cursor-pointer active:scale-[0.97] transition-transform"
          >
            <CornerBrackets size={7} color="#8ba897" inset={2} />
            <ExitDoorIcon className="w-5 h-5" />
            <span>{t('hud.leaveCloset')}</span>
          </button>
        ) : (
          <>
            {hoverTarget?.kind === 'dual' && (
              <button
                type="button"
                data-testid="mobile-inspect-btn"
                aria-label={t('mobile.inspectDetailAria', {
                  label: localizeText(hoverTarget.label),
                })}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  triggerHaptic(10);
                  onInspectCenter();
                }}
                className="relative min-h-[44px] min-w-[44px] px-3.5 flex items-center gap-1.5 archival-plate-brass text-[#efe4cc] text-xs font-medium tracking-cta touch-none cursor-pointer active:scale-[0.97] transition-transform"
              >
                <CornerBrackets size={6} color="#dfc07a" inset={2} />
                <MagnifierIcon className="w-4 h-4 shrink-0 text-[#e0b86c]" />
                <span>{t('mobile.inspectDetail')}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="mobile-interact-btn"
              aria-label={
                hoverTarget
                  ? `${hoverTarget.kind === 'inspect' ? t('mobile.inspect') : t('mobile.interact')}: ${localizeText(hoverTarget.label)}`
                  : t('mobile.investigateAria')
              }
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                e.currentTarget.blur();
                triggerHaptic(hoverTarget ? 12 : 8);
                onInteractCenter();
              }}
              className={`relative min-w-[82px] max-w-[148px] h-[62px] px-3.5 flex flex-col items-center justify-center gap-0.5 touch-none cursor-pointer active:scale-[0.97] transition-all ${
                hoverTarget
                  ? 'archival-cta text-[#fbf2e1]'
                  : 'archival-plate text-[#d0cabd]'
              }`}
            >
              <CornerBrackets size={7} color={hoverTarget ? '#f6dba6' : '#8c836e'} inset={2} />
              <div className="flex items-center gap-1.5">
                <TargetReticleIcon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-semibold tracking-cta">
                  {hoverTarget
                    ? hoverTarget.kind === 'inspect'
                      ? t('mobile.inspect')
                      : t('mobile.interact')
                    : t('mobile.investigate')}
                </span>
              </div>
              {hoverTarget && (
                <span className="text-[10px] text-[#f5dfae] max-w-[122px] truncate leading-tight">
                  {localizeText(hoverTarget.label)}
                </span>
              )}
            </button>
          </>
        )}
      </div>
    </>
  );
};
