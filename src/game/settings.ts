import { isLanguageCode, LanguageCode } from './i18n';
import type { AutoPlaySpeed } from './autoPlayPlanner';
import type { CrosshairStyle, DifficultyPreset, VisualFilterPreset } from './playerMechanics';

export type GraphicsQualityTier = 'auto' | 'high' | 'low';
export type QualityTier = GraphicsQualityTier;
export type AcousticProfile = 'balanced' | 'night' | 'forensic';

export interface UserSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  lookSensitivity: number; // 0.4..2.0
  qualityTier: GraphicsQualityTier;
  language: LanguageCode;
  autoPlaySpeed: AutoPlaySpeed;
  autoPlayCollectRelics: boolean;
  // v1.1.0 Director's Cut visual & gameplay controls
  fov: number; // 55..85
  headBobEnabled: boolean;
  crosshairStyle: CrosshairStyle;
  difficulty: DifficultyPreset;
  // v1.2.0 Archival film color grading filter
  visualFilter: VisualFilterPreset;
  // v1.4.0 High-contrast accessibility reticle
  highContrastReticle: boolean;
  // v1.5.0 Dynamic acoustic EQ profile
  acousticProfile: AcousticProfile;
}

export const SETTINGS_STORAGE_KEY = 'prison_escape_v7_settings';

export const DEFAULT_USER_SETTINGS: UserSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  bgmVolume: 0.55,
  sfxVolume: 0.78,
  lookSensitivity: 1.0,
  qualityTier: 'auto',
  language: 'zh-Hant',
  autoPlaySpeed: 1,
  autoPlayCollectRelics: true,
  fov: 64,
  headBobEnabled: true,
  crosshairStyle: 'archival',
  difficulty: 'standard',
  visualFilter: 'standard',
  highContrastReticle: false,
  acousticProfile: 'balanced',
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

export function sanitizeUserSettings(raw: Partial<UserSettings> | null | undefined): UserSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_USER_SETTINGS };
  }
  const tier =
    raw.qualityTier === 'high' || raw.qualityTier === 'low' || raw.qualityTier === 'auto'
      ? raw.qualityTier
      : DEFAULT_USER_SETTINGS.qualityTier;
  const language: LanguageCode = isLanguageCode(raw.language)
    ? raw.language
    : DEFAULT_USER_SETTINGS.language;
  const autoPlaySpeed: AutoPlaySpeed =
    raw.autoPlaySpeed === 1 || raw.autoPlaySpeed === 2 || raw.autoPlaySpeed === 4
      ? raw.autoPlaySpeed
      : DEFAULT_USER_SETTINGS.autoPlaySpeed;
  const autoPlayCollectRelics =
    typeof raw.autoPlayCollectRelics === 'boolean'
      ? raw.autoPlayCollectRelics
      : DEFAULT_USER_SETTINGS.autoPlayCollectRelics;
  const crosshairStyle: CrosshairStyle =
    raw.crosshairStyle === 'archival' ||
    raw.crosshairStyle === 'minimal' ||
    raw.crosshairStyle === 'precision'
      ? raw.crosshairStyle
      : DEFAULT_USER_SETTINGS.crosshairStyle;
  const difficulty: DifficultyPreset =
    raw.difficulty === 'explorer' ||
    raw.difficulty === 'standard' ||
    raw.difficulty === 'hardcore'
      ? raw.difficulty
      : DEFAULT_USER_SETTINGS.difficulty;

  const visualFilter: VisualFilterPreset =
    raw.visualFilter === 'standard' ||
    raw.visualFilter === 'noir' ||
    raw.visualFilter === 'phosphor' ||
    raw.visualFilter === 'sepia'
      ? raw.visualFilter
      : DEFAULT_USER_SETTINGS.visualFilter;

  return {
    bgmEnabled: typeof raw.bgmEnabled === 'boolean' ? raw.bgmEnabled : DEFAULT_USER_SETTINGS.bgmEnabled,
    sfxEnabled: typeof raw.sfxEnabled === 'boolean' ? raw.sfxEnabled : DEFAULT_USER_SETTINGS.sfxEnabled,
    bgmVolume: clamp(
      typeof raw.bgmVolume === 'number' && Number.isFinite(raw.bgmVolume)
        ? raw.bgmVolume
        : DEFAULT_USER_SETTINGS.bgmVolume,
      0,
      1,
    ),
    sfxVolume: clamp(
      typeof raw.sfxVolume === 'number' && Number.isFinite(raw.sfxVolume)
        ? raw.sfxVolume
        : DEFAULT_USER_SETTINGS.sfxVolume,
      0,
      1,
    ),
    lookSensitivity: clamp(
      typeof raw.lookSensitivity === 'number' && Number.isFinite(raw.lookSensitivity)
        ? raw.lookSensitivity
        : DEFAULT_USER_SETTINGS.lookSensitivity,
      0.4,
      2.0,
    ),
    qualityTier: tier,
    language,
    autoPlaySpeed,
    autoPlayCollectRelics,
    fov: Math.round(
      clamp(
        typeof raw.fov === 'number' && Number.isFinite(raw.fov)
          ? raw.fov
          : DEFAULT_USER_SETTINGS.fov,
        55,
        85,
      ),
    ),
    headBobEnabled:
      typeof raw.headBobEnabled === 'boolean'
        ? raw.headBobEnabled
        : DEFAULT_USER_SETTINGS.headBobEnabled,
    crosshairStyle,
    difficulty,
    visualFilter,
    highContrastReticle:
      typeof raw.highContrastReticle === 'boolean'
        ? raw.highContrastReticle
        : DEFAULT_USER_SETTINGS.highContrastReticle,
    acousticProfile:
      raw.acousticProfile === 'balanced' ||
      raw.acousticProfile === 'night' ||
      raw.acousticProfile === 'forensic'
        ? raw.acousticProfile
        : DEFAULT_USER_SETTINGS.acousticProfile,
  };
}

export function loadUserSettings(): UserSettings {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_USER_SETTINGS };
    }
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_USER_SETTINGS };
    return sanitizeUserSettings(JSON.parse(raw) as Partial<UserSettings>);
  } catch {
    return { ...DEFAULT_USER_SETTINGS };
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(sanitizeUserSettings(settings)));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}
