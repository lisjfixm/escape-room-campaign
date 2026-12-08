import { QualityTier } from './settings';

export interface GraphicsProfileInput {
  qualityTier: QualityTier;
  isSoftwareGl: boolean;
  isCoarsePointer: boolean;
  devicePixelRatio: number;
}

export interface GraphicsProfile {
  isLowPower: boolean;
  pixelRatio: number;
  enableBloom: boolean;
  enableShadows: boolean;
  enableDust: boolean;
  raycastIntervalMs: number;
}

/**
 * Computes deterministic rendering & raycast budgets across desktop GPU,
 * mobile/coarse-pointer devices, explicit Eco/High tiers, and software WebGL.
 */
export function resolveGraphicsProfile(input: GraphicsProfileInput): GraphicsProfile {
  const safeDpr = Number.isFinite(input.devicePixelRatio) && input.devicePixelRatio > 0
    ? input.devicePixelRatio
    : 1;

  const isLowPower =
    input.isSoftwareGl ||
    input.qualityTier === 'low' ||
    (input.qualityTier === 'auto' && input.isCoarsePointer);

  const pixelRatio = input.isSoftwareGl
    ? 1
    : isLowPower
      ? Math.min(safeDpr, 1.15)
      : Math.min(safeDpr, 2);

  return {
    isLowPower,
    pixelRatio,
    enableBloom: !isLowPower && !input.isSoftwareGl,
    enableShadows: !isLowPower && !input.isSoftwareGl,
    enableDust: !isLowPower,
    raycastIntervalMs: isLowPower ? 150 : 110,
  };
}
