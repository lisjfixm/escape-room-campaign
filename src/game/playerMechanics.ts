/**
 * Pure first-person movement, stance (crouch/sprint), stamina, optical focus zoom,
 * and forensic pulse cooldown math for v1.1.0 Archival Director's Cut.
 */

export type DifficultyPreset = 'explorer' | 'standard' | 'hardcore';
export type CrosshairStyle = 'archival' | 'minimal' | 'precision';

export interface DifficultyTuning {
  id: DifficultyPreset;
  /** Multiplier applied to patrol/spotlight exposure buildup rate */
  exposureRateMult: number;
  /** Cooldown in seconds between Forensic Sonar Pulses */
  pulseCooldownSec: number;
  /** Max detection radius of Forensic Sonar Pulse in meters */
  pulseRadiusM: number;
  /** Duration in seconds that pulse highlights stay visible */
  pulseDurationSec: number;
  /** Stamina drain rate per second while sprinting */
  staminaDrainPerSec: number;
  /** Stamina recovery rate per second while not sprinting */
  staminaRegenPerSec: number;
}

export const DIFFICULTY_TUNING: Record<DifficultyPreset, DifficultyTuning> = {
  explorer: {
    id: 'explorer',
    exposureRateMult: 0.65,
    pulseCooldownSec: 4.0,
    pulseRadiusM: 9.0,
    pulseDurationSec: 4.5,
    staminaDrainPerSec: 0.16,
    staminaRegenPerSec: 0.34,
  },
  standard: {
    id: 'standard',
    exposureRateMult: 1.0,
    pulseCooldownSec: 8.0,
    pulseRadiusM: 7.5,
    pulseDurationSec: 3.5,
    staminaDrainPerSec: 0.24,
    staminaRegenPerSec: 0.26,
  },
  hardcore: {
    id: 'hardcore',
    exposureRateMult: 1.45,
    pulseCooldownSec: 14.0,
    pulseRadiusM: 6.0,
    pulseDurationSec: 2.5,
    staminaDrainPerSec: 0.34,
    staminaRegenPerSec: 0.2,
  },
};

export const STAND_EYE_HEIGHT = 1.65;
export const CROUCH_EYE_HEIGHT = 1.05;
export const BASE_WALK_SPEED = 2.45;
export const SPRINT_SPEED = 3.75;
export const CROUCH_SPEED = 1.45;
export const ZOOM_TARGET_FOV = 38;
export const SPRINT_FOV_BOOST = 6.5;

export interface PlayerPostureState {
  crouching: boolean;
  crouchBlend: number; // 0 = standing, 1 = fully crouched
  sprinting: boolean;
  stamina: number; // 0..1
  exhausted: boolean;
  zooming: boolean;
  zoomBlend: number; // 0..1
  eyeHeight: number;
  speedMult: number;
  fovDelta: number;
  stepCadenceMult: number;
}

export function createInitialPostureState(): PlayerPostureState {
  return {
    crouching: false,
    crouchBlend: 0,
    sprinting: false,
    stamina: 1,
    exhausted: false,
    zooming: false,
    zoomBlend: 0,
    eyeHeight: STAND_EYE_HEIGHT,
    speedMult: 1,
    fovDelta: 0,
    stepCadenceMult: 1,
  };
}

export interface PostureStepInput {
  dt: number;
  wantsCrouch: boolean;
  wantsSprint: boolean;
  wantsZoom: boolean;
  isMoving: boolean;
  canAct: boolean;
  baseFov: number;
  difficulty: DifficultyPreset;
}

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Advances crouch, sprint, stamina, and optical zoom smoothly for one simulation tick.
 */
export function stepPlayerPosture(
  prev: PlayerPostureState,
  input: PostureStepInput,
): PlayerPostureState {
  const dt = clamp(input.dt, 0, 0.2);
  const tuning = DIFFICULTY_TUNING[input.difficulty] ?? DIFFICULTY_TUNING.standard;

  const crouching = input.canAct && input.wantsCrouch;
  const zooming = input.canAct && input.wantsZoom;

  let stamina = clamp(prev.stamina, 0, 1);
  let exhausted = prev.exhausted;

  // Sprint only when standing, moving, not zooming, and not exhausted
  const canSprint =
    input.canAct &&
    input.wantsSprint &&
    input.isMoving &&
    !crouching &&
    !zooming &&
    !exhausted &&
    stamina > 0.02;

  if (canSprint) {
    stamina = Math.max(0, stamina - tuning.staminaDrainPerSec * dt);
    if (stamina <= 0.01) {
      exhausted = true;
    }
  } else {
    const regenRate = exhausted ? tuning.staminaRegenPerSec * 0.85 : tuning.staminaRegenPerSec;
    stamina = Math.min(1, stamina + regenRate * dt);
    if (exhausted && stamina >= 0.3) {
      exhausted = false;
    }
  }

  const crouchRate = 1 - Math.exp(-11 * dt);
  const crouchBlend = clamp(
    prev.crouchBlend + ((crouching ? 1 : 0) - prev.crouchBlend) * crouchRate,
    0,
    1,
  );

  const zoomRate = 1 - Math.exp(-13 * dt);
  const zoomBlend = clamp(
    prev.zoomBlend + ((zooming ? 1 : 0) - prev.zoomBlend) * zoomRate,
    0,
    1,
  );

  const eyeHeight = STAND_EYE_HEIGHT + (CROUCH_EYE_HEIGHT - STAND_EYE_HEIGHT) * crouchBlend;

  const targetSpeed = canSprint
    ? SPRINT_SPEED
    : BASE_WALK_SPEED + (CROUCH_SPEED - BASE_WALK_SPEED) * crouchBlend;
  const zoomSlowdown = 1 - zoomBlend * 0.25;
  const speedMult = (targetSpeed / BASE_WALK_SPEED) * zoomSlowdown;

  const zoomFovOffset = (ZOOM_TARGET_FOV - input.baseFov) * zoomBlend;
  const sprintFovOffset = canSprint ? SPRINT_FOV_BOOST * (1 - zoomBlend) : 0;
  const fovDelta = zoomFovOffset + sprintFovOffset;

  const stepCadenceMult = canSprint ? 1.42 : 1 - crouchBlend * 0.28;

  return {
    crouching,
    crouchBlend,
    sprinting: canSprint,
    stamina,
    exhausted,
    zooming,
    zoomBlend,
    eyeHeight,
    speedMult,
    fovDelta,
    stepCadenceMult,
  };
}

export interface ForensicPulseState {
  active: boolean;
  elapsed: number;
  radius: number;
  opacity: number;
  cooldownRemaining: number;
  cooldownTotal: number;
  highlightRemaining: number;
}

export function createInitialPulseState(): ForensicPulseState {
  return {
    active: false,
    elapsed: 0,
    radius: 0.2,
    opacity: 0,
    cooldownRemaining: 0,
    cooldownTotal: DIFFICULTY_TUNING.standard.pulseCooldownSec,
    highlightRemaining: 0,
  };
}

export function triggerForensicPulse(
  prev: ForensicPulseState,
  difficulty: DifficultyPreset,
): { state: ForensicPulseState; triggered: boolean } {
  const tuning = DIFFICULTY_TUNING[difficulty] ?? DIFFICULTY_TUNING.standard;
  if (prev.cooldownRemaining > 0.05) {
    return { state: prev, triggered: false };
  }
  return {
    triggered: true,
    state: {
      active: true,
      elapsed: 0,
      radius: 0.25,
      opacity: 0.85,
      cooldownRemaining: tuning.pulseCooldownSec,
      cooldownTotal: tuning.pulseCooldownSec,
      highlightRemaining: tuning.pulseDurationSec,
    },
  };
}

export function stepForensicPulse(
  prev: ForensicPulseState,
  dt: number,
  difficulty: DifficultyPreset,
): ForensicPulseState {
  const safeDt = clamp(dt, 0, 0.2);
  const tuning = DIFFICULTY_TUNING[difficulty] ?? DIFFICULTY_TUNING.standard;
  const waveDuration = 1.15;

  const cooldownRemaining = Math.max(0, prev.cooldownRemaining - safeDt);
  const highlightRemaining = Math.max(0, prev.highlightRemaining - safeDt);

  if (!prev.active) {
    return {
      ...prev,
      cooldownRemaining,
      highlightRemaining,
      opacity: 0,
    };
  }

  const elapsed = prev.elapsed + safeDt;
  const t = clamp(elapsed / waveDuration, 0, 1);
  // Ease-out cubic wave expansion
  const eased = 1 - Math.pow(1 - t, 3);
  const radius = 0.25 + (tuning.pulseRadiusM - 0.25) * eased;
  const opacity = t >= 1 ? 0 : (1 - t) * (1 - t) * 0.82;

  return {
    active: t < 1,
    elapsed,
    radius,
    opacity,
    cooldownRemaining,
    cooldownTotal: prev.cooldownTotal,
    highlightRemaining,
  };
}


export type FlashlightBeamMode = 'warm' | 'uv';
export type VisualFilterPreset = 'standard' | 'noir' | 'phosphor' | 'sepia';

export const FLASHLIGHT_BEAM_PRESETS: Record<
  FlashlightBeamMode,
  { colorHex: number; bounceHex: number; intensityMult: number; labelEn: string; labelZh: string }
> = {
  warm: {
    colorHex: 0xffe4b8,
    bounceHex: 0xffd296,
    intensityMult: 1.0,
    labelEn: 'Warm Tungsten',
    labelZh: '暖鎢絲光',
  },
  uv: {
    colorHex: 0x9b6bff,
    bounceHex: 0x6b3fd9,
    intensityMult: 1.18,
    labelEn: '365nm UV Blacklight',
    labelZh: '365nm 紫外鑑識燈',
  },
};

export function getVisualFilterCss(preset: VisualFilterPreset): string {
  switch (preset) {
    case 'noir':
      return 'grayscale(0.92) contrast(1.16) brightness(0.96)';
    case 'phosphor':
      return 'sepia(0.45) hue-rotate(84deg) saturate(1.25) contrast(1.12)';
    case 'sepia':
      return 'sepia(0.58) contrast(1.06) brightness(0.97)';
    default:
      return 'none';
  }
}
