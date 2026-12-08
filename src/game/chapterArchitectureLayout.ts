import { WallSide } from './campaignData';

export interface ArchRibPlan {
  zPositions: number[];
  ribSpanX: number;
  ribTopY: number;
  clearanceY: number;
}

export interface WallFeaturePlacement {
  side: WallSide;
  x: number;
  y: number;
  z: number;
  rotY: number;
  width: number;
}

export interface RadialSpokePlan {
  angle: number;
  midX: number;
  midZ: number;
  length: number;
}

/**
 * Computes evenly spaced ceiling vault ribs / roof trusses along the room's Z axis,
 * staying safely inset from North/South end walls and preserving >= 2.25m player headroom.
 */
export function computeOverheadRibPlan(
  width: number,
  depth: number,
  height: number,
  spacing = 2.35,
): ArchRibPlan {
  const insetZ = 0.85;
  const usableDepth = Math.max(0, depth - insetZ * 2);
  const count = Math.max(2, Math.min(6, Math.floor(usableDepth / spacing) + 1));
  const zPositions: number[] = [];

  if (count === 1) {
    zPositions.push(0);
  } else {
    const startZ = -depth / 2 + insetZ;
    const endZ = depth / 2 - insetZ;
    const step = (endZ - startZ) / (count - 1);
    for (let i = 0; i < count; i++) {
      zPositions.push(Number((startZ + step * i).toFixed(3)));
    }
  }

  const ribDepth = Math.min(0.28, Math.max(0.14, height - 2.35));
  return {
    zPositions,
    ribSpanX: Math.max(1.2, width - 0.16),
    ribTopY: height - 0.04,
    clearanceY: height - ribDepth,
  };
}

/**
 * Picks a guaranteed door-free wall side for an eye-level architectural wall feature
 * (such as a precinct cork investigation board or archival dossier alcove).
 * Returns null if all 4 walls carry portals or the wall is too narrow.
 */
export function selectClearWallForFeature(
  width: number,
  depth: number,
  usedSides: ReadonlySet<WallSide>,
  preferredOrder: readonly WallSide[] = ['north', 'west', 'east', 'south'],
  featureWidth = 1.45,
  eyeHeight = 1.54,
): WallFeaturePlacement | null {
  for (const side of preferredOrder) {
    if (usedSides.has(side)) continue;
    const span = side === 'north' || side === 'south' ? width : depth;
    if (span < featureWidth + 0.9) continue;

    if (side === 'north') {
      return {
        side,
        x: 0,
        y: eyeHeight,
        z: -depth / 2 + 0.06,
        rotY: 0,
        width: featureWidth,
      };
    }
    if (side === 'south') {
      return {
        side,
        x: 0,
        y: eyeHeight,
        z: depth / 2 - 0.06,
        rotY: Math.PI,
        width: featureWidth,
      };
    }
    if (side === 'west') {
      return {
        side,
        x: -width / 2 + 0.06,
        y: eyeHeight,
        z: 0,
        rotY: Math.PI / 2,
        width: featureWidth,
      };
    }
    return {
      side,
      x: width / 2 - 0.06,
      y: eyeHeight,
      z: 0,
      rotY: -Math.PI / 2,
      width: featureWidth,
    };
  }
  return null;
}

/**
 * Computes the 6 inlaid golden floor radial spokes connecting the Hidden Archive dais
 * center `(0, centerZ)` outward to the 6 ceremonial relic pedestals.
 */
export function computeArchiveFloorSpokes(
  centerZ = -0.35,
  innerRadius = 1.24,
  outerRadius = 2.18,
): RadialSpokePlan[] {
  const spokes: RadialSpokePlan[] = [];
  const length = Math.max(0.2, outerRadius - innerRadius);
  const midR = innerRadius + length * 0.5;
  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI * 0.36 + (i / 5) * (Math.PI * 1.48);
    const dx = Math.sin(angle);
    const dz = -Math.cos(angle);
    spokes.push({
      angle,
      midX: dx * midR,
      midZ: centerZ + dz * midR,
      length,
    });
  }
  return spokes;
}
