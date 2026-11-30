import { ClueId } from './types';

export interface InspectSpec {
  id: string;
  label: string;
  target: [number, number, number];
  cameraPos: [number, number, number];
  viaPos?: [number, number, number];
  fov?: number;
  caption?: string;
  recordClueId?: ClueId;
  avoidOcclusion?: boolean;
}

export interface CameraPoseSnapshot {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  fov: number;
}

export type InspectMode = 'idle' | 'entering' | 'active' | 'exiting';

export const INSPECT_DURATION_SEC = 0.42;

export function clamp01(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t;
}

/**
 * Hermite smoothstep ease-in-out curve (gentle start/end, crisp middle, zero jerk).
 */
export function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Quintic smootherstep for ultra-silky camera gliding.
 */
export function smootherstep(t: number): number {
  const c = clamp01(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

export type Vec3Tuple = [number, number, number];

/**
 * Evaluates a quadratic Bezier curve B(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2.
 * Guarantees exact endpoints B(0) = P0 and B(1) = P2 so return transitions never drift.
 */
export function evalQuadraticBezier(
  p0: Vec3Tuple,
  p1: Vec3Tuple,
  p2: Vec3Tuple,
  t: number,
): Vec3Tuple {
  const u = clamp01(t);
  const inv = 1 - u;
  const w0 = inv * inv;
  const w1 = 2 * inv * u;
  const w2 = u * u;
  return [
    w0 * p0[0] + w1 * p1[0] + w2 * p2[0],
    w0 * p0[1] + w1 * p1[1] + w2 * p2[1],
    w0 * p0[2] + w1 * p1[2] + w2 * p2[2],
  ];
}

/**
 * Computes a smooth obstacle-clearing Bezier control waypoint between player camera and close-up pose.
 * When explicit viaPos is provided, blends smoothly around it; otherwise pulls midpoint gently
 * along the target's clear approach normal so the camera never clips into walls or furniture.
 */
export function computeApproachWaypoint(
  start: Vec3Tuple,
  end: Vec3Tuple,
  target: Vec3Tuple,
  explicitVia?: Vec3Tuple,
  avoidOcclusion = false,
): Vec3Tuple {
  if (explicitVia) {
    return [explicitVia[0], explicitVia[1], explicitVia[2]];
  }
  const midX = (start[0] + end[0]) * 0.5;
  const midY = (start[1] + end[1]) * 0.5;
  const midZ = (start[2] + end[2]) * 0.5;

  // Approach direction pointing from target surface outward toward final camera pose
  const ax = end[0] - target[0];
  const ay = end[1] - target[1];
  const az = end[2] - target[2];
  const aLen = Math.hypot(ax, ay, az) || 1;
  const nx = ax / aLen;
  const ny = ay / aLen;
  const nz = az / aLen;

  // Lift/pull midpoint gently outward along the clear approach side to avoid furniture/wall grazing
  const pull = avoidOcclusion ? 0.38 : 0.14;
  return [
    midX + nx * pull,
    midY + Math.max(0, ny) * pull + (avoidOcclusion ? 0.12 : 0.03),
    midZ + nz * pull,
  ];
}

/**
 * Advances the close-up inspection transition state machine cleanly.
 */
export function advanceInspectTransition(
  mode: InspectMode,
  progress: number,
  dt: number,
  duration = INSPECT_DURATION_SEC,
): { mode: InspectMode; progress: number } {
  const safeDur = Math.max(0.05, duration);
  if (mode === 'entering') {
    const next = progress + dt / safeDur;
    if (next >= 1) return { mode: 'active', progress: 1 };
    return { mode: 'entering', progress: next };
  }
  if (mode === 'exiting') {
    const next = progress - dt / safeDur;
    if (next <= 0) return { mode: 'idle', progress: 0 };
    return { mode: 'exiting', progress: next };
  }
  return { mode, progress: clamp01(progress) };
}

/**
 * Computes normalized position, rotation, and FOV interpolation weights from raw progress [0..1].
 * On entrance: rotation leads slightly ahead of dolly-in so the lens centers on the object first.
 * On exit: mirrors the exact curve in reverse so returning feels symmetrical and never clips.
 */
export function computeInspectWeights(progress: number): {
  posT: number;
  rotT: number;
  fovT: number;
  lightT: number;
} {
  const p = clamp01(progress);
  return {
    posT: smootherstep(p),
    rotT: smootherstep(Math.min(1, p * 1.15)),
    fovT: smoothstep(p),
    lightT: smoothstep(p),
  };
}
