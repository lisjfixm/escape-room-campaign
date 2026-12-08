/**
 * Pure first-person compass bearing & cardinal heading tape math.
 * World convention: -Z is North (0°), +X is East (90°), +Z is South (180°), -X is West (270°).
 * Camera forward vector is (-sin(yaw), 0, -cos(yaw)), so bearingDeg = ((-yaw * 180 / PI) mod 360).
 */

export type CardinalId = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface CompassTick {
  deg: number;
  /** Signed angular offset in degrees relative to current bearing, in [-halfSpan, +halfSpan] */
  offsetDeg: number;
  cardinal: CardinalId | null;
  major: boolean;
}

const CARDINAL_ANGLES: readonly { deg: number; id: CardinalId }[] = [
  { deg: 0, id: 'N' },
  { deg: 45, id: 'NE' },
  { deg: 90, id: 'E' },
  { deg: 135, id: 'SE' },
  { deg: 180, id: 'S' },
  { deg: 225, id: 'SW' },
  { deg: 270, id: 'W' },
  { deg: 315, id: 'NW' },
];

export function yawToBearingDeg(yawRad: number): number {
  const raw = ((-yawRad * 180) / Math.PI) % 360;
  const normalized = raw < 0 ? raw + 360 : raw;
  return normalized >= 359.9999 ? 0 : normalized + 0;
}

export function bearingToCardinal(bearingDeg: number): CardinalId {
  const norm = ((bearingDeg % 360) + 360) % 360;
  const idx = Math.round(norm / 45) % 8;
  return CARDINAL_ANGLES[idx].id;
}

/**
 * Shortest signed angular difference (target - current) in (-180, 180].
 */
export function shortestAngleDeltaDeg(currentDeg: number, targetDeg: number): number {
  let diff = ((targetDeg - currentDeg + 540) % 360) - 180;
  if (diff <= -180) diff += 360;
  return diff + 0;
}

/**
 * Builds visible compass tape ticks every 15 degrees within ±halfSpanDeg of current bearing.
 */
export function computeCompassTicks(
  bearingDeg: number,
  halfSpanDeg = 75,
): CompassTick[] {
  const ticks: CompassTick[] = [];
  const cardinalMap = new Map<number, CardinalId>(
    CARDINAL_ANGLES.map((c) => [c.deg, c.id]),
  );

  for (let deg = 0; deg < 360; deg += 15) {
    const offsetDeg = shortestAngleDeltaDeg(bearingDeg, deg);
    if (Math.abs(offsetDeg) <= halfSpanDeg) {
      const cardinal = cardinalMap.get(deg) ?? null;
      ticks.push({
        deg,
        offsetDeg,
        cardinal,
        major: deg % 45 === 0,
      });
    }
  }

  ticks.sort((a, b) => a.offsetDeg - b.offsetDeg);
  return ticks;
}
