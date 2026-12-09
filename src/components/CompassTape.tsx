import React, { useMemo } from 'react';
import {
  bearingToCardinal,
  CardinalId,
  computeCompassTicks,
} from '../game/compassMath';
import { useI18n } from '../game/i18nContext';
import type { UiKey } from '../game/i18n';

interface CompassTapeProps {
  bearingDeg: number;
}

const CARDINAL_KEY: Record<CardinalId, UiKey> = {
  N: 'compass.N',
  NE: 'compass.NE',
  E: 'compass.E',
  SE: 'compass.SE',
  S: 'compass.S',
  SW: 'compass.SW',
  W: 'compass.W',
  NW: 'compass.NW',
};

const HALF_SPAN_DEG = 68;

/**
 * Slim 1984 engraved brass orientation strip showing world-aligned cardinal heading
 * (N = -Z, E = +X, S = +Z, W = -X) without obstructing the center playfield.
 */
export const CompassTape: React.FC<CompassTapeProps> = ({ bearingDeg }) => {
  const { t } = useI18n();
  const rounded = ((Math.round(bearingDeg) % 360) + 360) % 360;
  const cardinal = bearingToCardinal(rounded);
  const ticks = useMemo(() => computeCompassTicks(rounded, HALF_SPAN_DEG), [rounded]);

  return (
    <div
      data-testid="hud-compass-tape"
      data-bearing={rounded}
      data-cardinal={cardinal}
      role="img"
      aria-label={t('compass.aria', {
        cardinal: t(CARDINAL_KEY[cardinal]),
        deg: String(rounded).padStart(3, '0'),
      })}
      className="hidden xl:flex fixed top-3.5 sm:top-4 xl:left-[46.5%] 2xl:left-1/2 -translate-x-1/2 w-[150px] 2xl:w-[198px] flex-col items-center pointer-events-none select-none"
    >
      <div className="relative w-full h-[30px] archival-plate px-2 overflow-hidden flex items-center">
        {/* Top center brass lubber needle */}
        <svg
          aria-hidden="true"
          viewBox="0 0 10 6"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-1.5 text-[#e6c072] z-10"
        >
          <path d="M5 6L1 0h8z" fill="currentColor" />
        </svg>

        {/* Moving engraved degree & cardinal tick strip */}
        <div className="relative w-full h-full overflow-hidden">
          {ticks.map((tick) => {
            const pct = 50 + (tick.offsetDeg / HALF_SPAN_DEG) * 50;
            const isPrimary =
              tick.cardinal === 'N' ||
              tick.cardinal === 'E' ||
              tick.cardinal === 'S' ||
              tick.cardinal === 'W';
            return (
              <div
                key={tick.deg}
                className="absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-end pb-1"
                style={{ left: `${pct}%` }}
              >
                {tick.cardinal ? (
                  <span
                    className={`font-mono-tabular leading-none tracking-wider ${
                      tick.cardinal === 'N'
                        ? 'text-[11px] font-bold text-[#e8a35a]'
                        : isPrimary
                          ? 'text-[10.5px] font-semibold text-[#f1e8d6]'
                          : 'text-[9px] text-[#9d9686]'
                    }`}
                  >
                    {t(CARDINAL_KEY[tick.cardinal])}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-[1px] h-2 bg-[#5c594c]"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Soft edge fade masks inside plate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#121614] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#121614] to-transparent"
        />
      </div>

      {/* Subtle numeric bearing readout tucked underneath */}
      <div className="mt-0.5 px-1.5 py-[1px] bg-[#101412]/85 border border-[#32362f] font-mono-tabular text-[9.5px] text-[#cbb686] tracking-[0.14em] leading-tight">
        {t(CARDINAL_KEY[cardinal])} · {String(rounded).padStart(3, '0')}°
      </div>
    </div>
  );
};
