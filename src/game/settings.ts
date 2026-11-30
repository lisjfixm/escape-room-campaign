export type GraphicsQualityTier = 'auto' | 'high' | 'low';
export type QualityTier = GraphicsQualityTier;

export interface UserSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  lookSensitivity: number; // 0.4..2.0
  qualityTier: GraphicsQualityTier;
}

export const SETTINGS_STORAGE_KEY = 'prison_escape_v7_settings';

export const DEFAULT_USER_SETTINGS: UserSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  bgmVolume: 0.55,
  sfxVolume: 0.78,
  lookSensitivity: 1.0,
  qualityTier: 'auto',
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
  return {
    bgmEnabled: typeof raw.bgmEnabled === 'boolean' ? raw.bgmEnabled : DEFAULT_USER_SETTINGS.bgmEnabled,
    sfxEnabled: typeof raw.sfxEnabled === 'boolean' ? raw.sfxEnabled : DEFAULT_USER_SETTINGS.sfxEnabled,
    bgmVolume: clamp(
      typeof raw.bgmVolume === 'number' ? raw.bgmVolume : DEFAULT_USER_SETTINGS.bgmVolume,
      0,
      1,
    ),
    sfxVolume: clamp(
      typeof raw.sfxVolume === 'number' ? raw.sfxVolume : DEFAULT_USER_SETTINGS.sfxVolume,
      0,
      1,
    ),
    lookSensitivity: clamp(
      typeof raw.lookSensitivity === 'number'
        ? raw.lookSensitivity
        : DEFAULT_USER_SETTINGS.lookSensitivity,
      0.4,
      2.0,
    ),
    qualityTier: tier,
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
