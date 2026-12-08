/**
 * Pure first-person handheld 1984 steel-torch optics & inertia math
 * (zero Three.js/DOM coupling for fast deterministic unit testing).
 */

export interface FlashlightFrameInput {
  active: boolean;
  currentPower: number;
  currentLagX: number;
  currentLagY: number;
  yawDelta: number;
  pitchDelta: number;
  dt: number;
  elapsedSec: number;
  walkDistance: number;
  moveBlend: number;
  reducedMotion: boolean;
}

export interface FlashlightFrameResult {
  nextPower: number;
  nextLagX: number;
  nextLagY: number;
  intensity: number;
  originX: number;
  originY: number;
  originZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  bounceIntensity: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function computeFlashlightFrame(
  input: FlashlightFrameInput,
): FlashlightFrameResult {
  const dt = Math.max(0.001, Math.min(0.1, input.dt));
  const targetPower = input.active ? 1 : 0;
  // Warm tungsten filament ramps up crisply (~140ms) and cools slightly faster (~110ms)
  const powerRate = input.active ? 14 : 18;
  const powerK = 1 - Math.exp(-powerRate * dt);
  let nextPower = input.currentPower + (targetPower - input.currentPower) * powerK;
  if (Math.abs(nextPower - targetPower) < 0.003) nextPower = targetPower;

  const motionScale = input.reducedMotion ? 0.15 : 1.0;

  // Rotational inertia: when player turns right (negative yawDelta), hand torch lags slightly left
  const yawImpulse = clamp(input.yawDelta * 2.4 * motionScale, -0.22, 0.22);
  const pitchImpulse = clamp(-input.pitchDelta * 1.8 * motionScale, -0.14, 0.14);
  const lagK = 1 - Math.exp(-10.5 * dt);
  const nextLagX = clamp(
    input.currentLagX + (yawImpulse - input.currentLagX) * lagK,
    -0.24,
    0.24,
  );
  const nextLagY = clamp(
    input.currentLagY + (pitchImpulse - input.currentLagY) * lagK,
    -0.16,
    0.16,
  );

  // Subtle right-hand carry bob coupled with walk stride
  const move = clamp(input.moveBlend, 0, 1);
  const carryBobX = Math.cos(input.walkDistance * 2.6) * 0.018 * move * motionScale;
  const carryBobY = Math.sin(input.walkDistance * 5.2) * 0.016 * move * motionScale;
  const breathY = Math.sin(input.elapsedSec * 1.45) * 0.004 * motionScale;

  // Microscopic tungsten filament warmth shimmer when ON
  const filament =
    input.reducedMotion || nextPower <= 0.001
      ? 1
      : 1 +
        Math.sin(input.elapsedSec * 13.7) * 0.012 +
        Math.sin(input.elapsedSec * 29.3) * 0.008;

  const baseIntensity = 10.2 * nextPower * nextPower * filament;
  const bounceIntensity = 0.85 * nextPower;

  return {
    nextPower: nextPower + 0,
    nextLagX: nextLagX + 0,
    nextLagY: nextLagY + 0,
    intensity: baseIntensity + 0,
    originX: 0.16 + carryBobX + 0,
    originY: -0.14 + carryBobY + breathY + 0,
    originZ: -0.06,
    targetX: 0.04 + nextLagX + carryBobX * 1.8 + 0,
    targetY: -0.04 + nextLagY + carryBobY * 1.6 + 0,
    targetZ: -2.6,
    bounceIntensity: bounceIntensity + 0,
  };
}
