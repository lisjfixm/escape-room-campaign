import type { CampaignRoomSpec } from './campaignData';

export type RoomTheme = CampaignRoomSpec['theme'];

export interface AtmosphereParticleProfile {
  colorHex: number;
  size: number;
  opacity: number;
  minY: number;
  maxY: number;
  /** Baseline drift velocity in m/s */
  baseVx: number;
  baseVy: number;
  baseVz: number;
  /** Per-particle random velocity spread in m/s */
  spreadVx: number;
  spreadVy: number;
  spreadVz: number;
  /** Whether to activate falling nocturnal rain streaks (outdoor wet weather) */
  rainStreaks: boolean;
  rainColorHex: number;
  rainOpacity: number;
  rainSpeed: number;
  rainWindX: number;
  rainWindZ: number;
  /** Whether exterior low ground mist ribbons should be mounted */
  exteriorMist: boolean;
  /** Whether distant harbor lighthouse beam sweeps across the night sky */
  lighthouseSweep: boolean;
}

export function resolveAtmosphereProfile(
  theme: RoomTheme,
  isOutdoor: boolean,
): AtmosphereParticleProfile {
  if (theme === 'archive') {
    return {
      colorHex: 0xf4d27a,
      size: 0.042,
      opacity: 0.56,
      minY: 0.2,
      maxY: 3.1,
      baseVx: 0.008,
      baseVy: 0.036,
      baseVz: -0.006,
      spreadVx: 0.035,
      spreadVy: 0.025,
      spreadVz: 0.035,
      rainStreaks: false,
      rainColorHex: 0xc8daf0,
      rainOpacity: 0,
      rainSpeed: 0,
      rainWindX: 0,
      rainWindZ: 0,
      exteriorMist: false,
      lighthouseSweep: false,
    };
  }

  if (isOutdoor) {
    switch (theme) {
      case 'town':
        return {
          colorHex: 0xc8dcf2,
          size: 0.038,
          opacity: 0.44,
          minY: 0.25,
          maxY: 5.4,
          baseVx: 0.18,
          baseVy: -0.14,
          baseVz: 0.08,
          spreadVx: 0.14,
          spreadVy: 0.09,
          spreadVz: 0.12,
          rainStreaks: true,
          rainColorHex: 0xaec8e6,
          rainOpacity: 0.34,
          rainSpeed: 6.2,
          rainWindX: 0.65,
          rainWindZ: 0.28,
          exteriorMist: true,
          lighthouseSweep: false,
        };
      case 'dock':
        return {
          colorHex: 0xb7d8ee,
          size: 0.04,
          opacity: 0.48,
          minY: 0.25,
          maxY: 5.6,
          baseVx: 0.32,
          baseVy: -0.16,
          baseVz: -0.12,
          spreadVx: 0.18,
          spreadVy: 0.1,
          spreadVz: 0.16,
          rainStreaks: true,
          rainColorHex: 0x9ec4e2,
          rainOpacity: 0.38,
          rainSpeed: 7.1,
          rainWindX: 1.05,
          rainWindZ: -0.35,
          exteriorMist: true,
          lighthouseSweep: true,
        };
      case 'precinct':
        return {
          colorHex: 0xc0d4eb,
          size: 0.036,
          opacity: 0.42,
          minY: 0.25,
          maxY: 5.2,
          baseVx: 0.28,
          baseVy: -0.12,
          baseVz: 0.1,
          spreadVx: 0.16,
          spreadVy: 0.08,
          spreadVz: 0.14,
          rainStreaks: true,
          rainColorHex: 0xa9c3e0,
          rainOpacity: 0.3,
          rainSpeed: 6.4,
          rainWindX: 0.9,
          rainWindZ: 0.32,
          exteriorMist: false,
          lighthouseSweep: false,
        };
      case 'train':
        return {
          colorHex: 0xd4c8b2,
          size: 0.038,
          opacity: 0.42,
          minY: 0.25,
          maxY: 5.0,
          baseVx: 0.24,
          baseVy: -0.1,
          baseVz: 0.14,
          spreadVx: 0.16,
          spreadVy: 0.09,
          spreadVz: 0.14,
          rainStreaks: true,
          rainColorHex: 0xb6c7db,
          rainOpacity: 0.28,
          rainSpeed: 5.9,
          rainWindX: 0.72,
          rainWindZ: 0.4,
          exteriorMist: true,
          lighthouseSweep: false,
        };
      default:
        // Prison yard / main gate open air
        return {
          colorHex: 0xc4d4e6,
          size: 0.034,
          opacity: 0.38,
          minY: 0.25,
          maxY: 5.0,
          baseVx: 0.14,
          baseVy: -0.09,
          baseVz: 0.06,
          spreadVx: 0.12,
          spreadVy: 0.06,
          spreadVz: 0.1,
          rainStreaks: true,
          rainColorHex: 0xa8bfd8,
          rainOpacity: 0.24,
          rainSpeed: 5.5,
          rainWindX: 0.5,
          rainWindZ: 0.2,
          exteriorMist: true,
          lighthouseSweep: false,
        };
    }
  }

  // Indoor chapter-specific particle atmospheres
  switch (theme) {
    case 'sewer':
      return {
        colorHex: 0x92c8b6,
        size: 0.035,
        opacity: 0.4,
        minY: 0.2,
        maxY: 2.8,
        baseVx: 0.012,
        baseVy: -0.065,
        baseVz: 0.018,
        spreadVx: 0.038,
        spreadVy: 0.04,
        spreadVz: 0.038,
        rainStreaks: false,
        rainColorHex: 0x92c8b6,
        rainOpacity: 0,
        rainSpeed: 0,
        rainWindX: 0,
        rainWindZ: 0,
        exteriorMist: false,
        lighthouseSweep: false,
      };
    case 'town':
      return {
        colorHex: 0xe6d6b5,
        size: 0.03,
        opacity: 0.34,
        minY: 0.2,
        maxY: 2.75,
        baseVx: 0.006,
        baseVy: -0.01,
        baseVz: 0.004,
        spreadVx: 0.032,
        spreadVy: 0.02,
        spreadVz: 0.032,
        rainStreaks: false,
        rainColorHex: 0xe6d6b5,
        rainOpacity: 0,
        rainSpeed: 0,
        rainWindX: 0,
        rainWindZ: 0,
        exteriorMist: false,
        lighthouseSweep: false,
      };
    case 'precinct':
      return {
        colorHex: 0xd6e1ea,
        size: 0.027,
        opacity: 0.3,
        minY: 0.2,
        maxY: 2.8,
        baseVx: 0.008,
        baseVy: -0.008,
        baseVz: -0.006,
        spreadVx: 0.028,
        spreadVy: 0.018,
        spreadVz: 0.028,
        rainStreaks: false,
        rainColorHex: 0xd6e1ea,
        rainOpacity: 0,
        rainSpeed: 0,
        rainWindX: 0,
        rainWindZ: 0,
        exteriorMist: false,
        lighthouseSweep: false,
      };
    case 'train':
      return {
        colorHex: 0xdec59c,
        size: 0.032,
        opacity: 0.36,
        minY: 0.2,
        maxY: 2.7,
        baseVx: 0.016,
        baseVy: -0.014,
        baseVz: 0.02,
        spreadVx: 0.044,
        spreadVy: 0.024,
        spreadVz: 0.044,
        rainStreaks: false,
        rainColorHex: 0xdec59c,
        rainOpacity: 0,
        rainSpeed: 0,
        rainWindX: 0,
        rainWindZ: 0,
        exteriorMist: false,
        lighthouseSweep: false,
      };
    case 'dock':
      return {
        colorHex: 0xc5d5de,
        size: 0.032,
        opacity: 0.35,
        minY: 0.2,
        maxY: 3.0,
        baseVx: 0.018,
        baseVy: -0.012,
        baseVz: -0.01,
        spreadVx: 0.04,
        spreadVy: 0.022,
        spreadVz: 0.04,
        rainStreaks: false,
        rainColorHex: 0xc5d5de,
        rainOpacity: 0,
        rainSpeed: 0,
        rainWindX: 0,
        rainWindZ: 0,
        exteriorMist: false,
        lighthouseSweep: false,
      };
    default:
      // Prison interior
      return {
        colorHex: 0xe8e4d0,
        size: 0.03,
        opacity: 0.34,
        minY: 0.2,
        maxY: 2.65,
        baseVx: 0,
        baseVy: -0.008,
        baseVz: 0,
        spreadVx: 0.042,
        spreadVy: 0.022,
        spreadVz: 0.042,
        rainStreaks: false,
        rainColorHex: 0xe8e4d0,
        rainOpacity: 0,
        rainSpeed: 0,
        rainWindX: 0,
        rainWindZ: 0,
        exteriorMist: false,
        lighthouseSweep: false,
      };
  }
}

/** Deterministic lighthouse rotation angle (radians) at elapsed seconds */
export function computeLighthouseSweepYaw(elapsedSec: number, reducedMotion = false): number {
  const speed = reducedMotion ? 0.14 : 0.42;
  return (elapsedSec * speed) % (Math.PI * 2);
}

/** Returns gentle atmospheric motion multiplier respecting reduced-motion preference */
export function resolveMotionScale(reducedMotion: boolean): number {
  return reducedMotion ? 0.22 : 1.0;
}
