/**
 * Pure first-person camera feel, head-bob damping, subtle strafe banking,
 * and diegetic 3D hover-reticle pulse math (zero DOM/Three.js coupling).
 */

export interface FpsCameraMotionInput {
  walkDistance: number;
  elapsedSec: number;
  /** Smoothed [0..1] walking blend factor */
  moveBlend: number;
  /** Smoothed [-1..1] lateral strafe input */
  strafeBlend: number;
  isHiding: boolean;
  reducedMotion: boolean;
}

export interface FpsCameraMotionResult {
  bobY: number;
  swayLateral: number;
  rollZ: number;
}

export function computeFpsCameraMotion(input: FpsCameraMotionInput): FpsCameraMotionResult {
  if (input.isHiding) {
    return {
      bobY: -0.25,
      swayLateral: 0,
      rollZ: 0,
    };
  }

  const move = Math.max(0, Math.min(1, input.moveBlend));
  const strafe = Math.max(-1, Math.min(1, input.strafeBlend));
  const scale = input.reducedMotion ? 0.18 : 1.0;

  const breathY = Math.sin(input.elapsedSec * 1.45) * 0.005 * scale;
  const walkBob = Math.sin(input.walkDistance * 5.2) * 0.028 * move * scale;
  const swayLateral = Math.cos(input.walkDistance * 2.6) * 0.011 * move * scale;
  // Subtle natural counter-bank when strafing left/right (max ~0.85 deg)
  const rollZ = -strafe * 0.015 * scale;

  return {
    bobY: walkBob + breathY + 0,
    swayLateral: swayLateral + 0,
    rollZ: rollZ + 0,
  };
}

export interface HoverReticlePulse {
  opacity: number;
  scaleBoost: number;
  lightIntensity: number;
}

export function computeHoverReticlePulse(
  elapsedSec: number,
  reducedMotion: boolean,
): HoverReticlePulse {
  if (reducedMotion) {
    return {
      opacity: 0.56,
      scaleBoost: 1.02,
      lightIntensity: 0.34,
    };
  }
  const wave = 0.5 + 0.5 * Math.sin(elapsedSec * 3.4);
  return {
    opacity: 0.44 + wave * 0.24,
    scaleBoost: 1.015 + wave * 0.024,
    lightIntensity: 0.28 + wave * 0.16,
  };
}

/**
 * Builds the 24-segment (48-vertex) 3D chamfered corner-bracket geometry positions
 * for a unit box [-0.5, 0.5]^3 where each corner draws 3 crisp tick arms of length `armRatio`.
 */
export function buildCornerBracketVertices(armRatio = 0.22): Float32Array {
  const r = Math.max(0.08, Math.min(0.45, armRatio));
  const out = new Float32Array(24 * 2 * 3);
  let ptr = 0;

  const pushSeg = (
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
  ) => {
    out[ptr++] = x1;
    out[ptr++] = y1;
    out[ptr++] = z1;
    out[ptr++] = x2;
    out[ptr++] = y2;
    out[ptr++] = z2;
  };

  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cx = sx * 0.5;
        const cy = sy * 0.5;
        const cz = sz * 0.5;
        pushSeg(cx, cy, cz, cx - sx * r, cy, cz);
        pushSeg(cx, cy, cz, cx, cy - sy * r, cz);
        pushSeg(cx, cy, cz, cx, cy, cz - sz * r);
      }
    }
  }

  return out;
}
