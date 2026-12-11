import { CAMPAIGN_ROOMS } from '../game/campaignData';
import { DEFAULT_USER_SETTINGS, UserSettings } from '../game/settings';
import { LevelId, RoomId, SoundEffect } from '../game/types';

export type AmbiencePresetId =
  | 'prison_cell'
  | 'prison_corridor'
  | 'prison_yard'
  | 'sewer_tunnel'
  | 'sewer_flooded'
  | 'town_alley'
  | 'town_interior'
  | 'precinct_hall'
  | 'precinct_alarm'
  | 'train_cabin'
  | 'dock_harbor'
  | 'archive_sanctuary';

export const AMBIENCE_PRESET_LIST: AmbiencePresetId[] = [
  'prison_cell',
  'prison_corridor',
  'prison_yard',
  'sewer_tunnel',
  'sewer_flooded',
  'town_alley',
  'town_interior',
  'precinct_hall',
  'precinct_alarm',
  'train_cabin',
  'dock_harbor',
  'archive_sanctuary',
];

export const BGM_THEME_LIST: LevelId[] = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'HIDDEN'];

export type MusicTrackId =
  | 'title'
  | 'prison'
  | 'sewer'
  | 'town'
  | 'police'
  | 'train'
  | 'harbor'
  | 'archive'
  | 'ending_normal'
  | 'ending_true';

export const MUSIC_TRACK_LIST: MusicTrackId[] = [
  'title',
  'prison',
  'sewer',
  'town',
  'police',
  'train',
  'harbor',
  'archive',
  'ending_normal',
  'ending_true',
];

export const LEVEL_TO_MUSIC_TRACK: Record<LevelId, MusicTrackId> = {
  L1: 'prison',
  L2: 'sewer',
  L3: 'town',
  L4: 'police',
  L5: 'train',
  L6: 'harbor',
  HIDDEN: 'archive',
};

export type BgmTrackKey = LevelId | 'TITLE' | 'ENDING_NORMAL' | 'ENDING_TRUE';

export interface BgmTrackConfig {
  key: BgmTrackKey;
  manifestKey: 'T0' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'T7' | 'T8' | 'T9';
  musicTrackId: MusicTrackId;
  file: string;
  loop: boolean;
  loopStart?: number;
  loopEnd?: number;
  defaultGain: number;
  duckAmbienceFactor?: number;
}

/**
 * Runtime BGM track roster mapped to public/assets/audio/bgm/<file>.
 * Loop boundaries match public/assets/audio/bgm/manifest.json after loop-seam re-cutting.
 * One-shot ending cues (ENDING_NORMAL, ENDING_TRUE) intentionally omit loopStart/loopEnd.
 */
export const BGM_TRACKS: Record<BgmTrackKey, BgmTrackConfig> = {
  TITLE: {
    key: 'TITLE',
    manifestKey: 'T0',
    musicTrackId: 'title',
    file: 'bgm_title.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 41.08,
    defaultGain: 0.6,
  },
  L1: {
    key: 'L1',
    manifestKey: 'L1',
    musicTrackId: 'prison',
    file: 'bgm_l1_prison.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 40.74,
    defaultGain: 1.0,
  },
  L2: {
    key: 'L2',
    manifestKey: 'L2',
    musicTrackId: 'sewer',
    file: 'bgm_l2_sewer.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 30.27,
    defaultGain: 1.0,
  },
  L3: {
    key: 'L3',
    manifestKey: 'L3',
    musicTrackId: 'town',
    file: 'bgm_l3_town.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 33.22,
    defaultGain: 1.0,
  },
  L4: {
    key: 'L4',
    manifestKey: 'L4',
    musicTrackId: 'police',
    file: 'bgm_l4_police.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 35.8,
    defaultGain: 1.0,
  },
  L5: {
    key: 'L5',
    manifestKey: 'L5',
    musicTrackId: 'train',
    file: 'bgm_l5_train.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 26.95,
    defaultGain: 1.0,
  },
  L6: {
    key: 'L6',
    manifestKey: 'L6',
    musicTrackId: 'harbor',
    file: 'bgm_l6_harbor.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 28.95,
    defaultGain: 1.0,
  },
  HIDDEN: {
    key: 'HIDDEN',
    manifestKey: 'T7',
    musicTrackId: 'archive',
    file: 'bgm_hidden_archive.ogg',
    loop: true,
    loopStart: 0,
    loopEnd: 33.6,
    defaultGain: 1.0,
  },
  ENDING_NORMAL: {
    key: 'ENDING_NORMAL',
    manifestKey: 'T8',
    musicTrackId: 'ending_normal',
    file: 'ending_normal.ogg',
    loop: false,
    defaultGain: 1.0,
  },
  ENDING_TRUE: {
    key: 'ENDING_TRUE',
    manifestKey: 'T9',
    musicTrackId: 'ending_true',
    file: 'ending_true.ogg',
    loop: false,
    defaultGain: 1.0,
    duckAmbienceFactor: 0.28,
  },
};

export const CHAPTER_BGM_TRACKS: BgmTrackConfig[] = BGM_THEME_LIST.map((lvl) => BGM_TRACKS[lvl]);

export const MUSIC_TRACK_TO_BGM_KEY: Record<MusicTrackId, BgmTrackKey> = {
  title: 'TITLE',
  prison: 'L1',
  sewer: 'L2',
  town: 'L3',
  police: 'L4',
  train: 'L5',
  harbor: 'L6',
  archive: 'HIDDEN',
  ending_normal: 'ENDING_NORMAL',
  ending_true: 'ENDING_TRUE',
};

export const BGM_KEY_TO_MUSIC_TRACK: Record<BgmTrackKey, MusicTrackId> = {
  TITLE: 'title',
  L1: 'prison',
  L2: 'sewer',
  L3: 'town',
  L4: 'police',
  L5: 'train',
  L6: 'harbor',
  HIDDEN: 'archive',
  ENDING_NORMAL: 'ending_normal',
  ENDING_TRUE: 'ending_true',
};

/**
 * Derive static BGM asset URL strictly from Vite's import.meta.env.BASE_URL (default './'),
 * ensuring relative subpath & static hosting compatibility without hardcoded root slashes or origins.
 */
export function resolveBgmAssetUrl(file: string, baseUrlOverride?: string): string {
  const envBase =
    baseUrlOverride ??
    ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './');
  const normalizedBase = envBase.endsWith('/') ? envBase : `${envBase}/`;
  const cleanFile = file.replace(/^\/+/, '');
  return `${normalizedBase}assets/audio/bgm/${cleanFile}`;
}

/** Generate equal-power sine/cosine gain curve for seamless crossfades. */
export function createEqualPowerFadeCurve(
  direction: 'in' | 'out',
  steps = 64,
  peak = 1,
): Float32Array<ArrayBuffer> {
  const count = Math.max(2, steps);
  const curve = new Float32Array(new ArrayBuffer(count * Float32Array.BYTES_PER_ELEMENT));
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const weight =
      direction === 'in' ? Math.sin(t * Math.PI * 0.5) : Math.cos(t * Math.PI * 0.5);
    curve[i] = Math.max(0.0001, weight * peak);
  }
  if (direction === 'out') {
    curve[count - 1] = 0.0001;
  }
  return curve;
}

export interface BgmDiagnostics {
  trackKey: BgmTrackKey;
  musicTrackId: MusicTrackId;
  mode: 'idle' | 'file' | 'procedural';
  paused: boolean;
  contextState: AudioContextState | 'uninitialized';
  activeFileTrack: BgmTrackKey | null;
  activeFileLoop: boolean | null;
  activeFileGain: number | null;
  fadingOutCount: number;
  droneActive: boolean;
  decodedTracks: BgmTrackKey[];
}

export const SOUND_EFFECT_LIST: SoundEffect[] = [
  'pickup',
  'metal_open',
  'wood_open',
  'locked',
  'unlock',
  'paper',
  'switch',
  'cut',
  'alarm',
  'victory',
  'step',
  'step_stone',
  'step_wood',
  'step_water',
  'step_gravel',
  'metal_clank',
  'metal_latch',
  'metal_chain',
  'metal_scrape',
  'metal_key_jingle',
  'metal_bar_rattle',
  'wood_creak',
  'wood_drawer',
  'wood_crate_lid',
  'wood_knock',
  'wood_board_lift',
  'water_drip',
  'water_splash',
  'water_valve',
  'water_flush',
  'water_slosh',
  'cloth_rustle',
  'mat_roll',
  'paper_tear',
  'paper_note',
  'electric_breaker',
  'electric_spark',
  'electric_hum',
  'card_beep',
  'keypad_press',
  'keypad_ok',
  'keypad_err',
  'lever_pull',
  'hoist_chain',
  'pry_brick',
  'niche_open',
  'pickup_metal',
  'pickup_small',
  'relic_place',
  'archive_chime',
  'door_heavy',
  'fail_thud',
];

export function resolveRoomAmbiencePreset(levelId: LevelId, roomId: RoomId): AmbiencePresetId {
  if (levelId === 'HIDDEN') return 'archive_sanctuary';
  if (levelId === 'L1') {
    if (roomId === 'room_04_yard' || roomId === 'room_05_gate') return 'prison_yard';
    if (roomId === 'room_02_corridor' || roomId === 'room_03_guard') return 'prison_corridor';
    return 'prison_cell';
  }
  if (levelId === 'L2') {
    if (roomId === 'room_10_well' || roomId === 'room_12_pump' || roomId === 'room_13_culvert') {
      return 'sewer_flooded';
    }
    return 'sewer_tunnel';
  }
  if (levelId === 'L3') {
    const spec = CAMPAIGN_ROOMS[roomId];
    return spec?.isOutdoor ? 'town_alley' : 'town_interior';
  }
  if (levelId === 'L4') {
    if (roomId === 'room_35_utility' || roomId === 'room_37_rooftop') return 'precinct_alarm';
    return 'precinct_hall';
  }
  if (levelId === 'L5') return 'train_cabin';
  return 'dock_harbor';
}

const WOOD_FLOOR_ROOMS = new Set<RoomId>([
  'room_43_crew',
  'room_54_plank',
  'room_55_office',
  'room_56_booth',
  'room_99_archive',
]);

const METAL_DECK_ROOMS = new Set<RoomId>([
  'room_36_mezzanine',
  'room_40_carA',
  'room_41_carB',
  'room_42_gangway',
  'room_46_tail',
  'room_52_hatch',
]);

const GRAVEL_OR_GRATE_ROOMS = new Set<RoomId>([
  'room_04_yard',
  'room_20_street',
  'room_22_alley',
  'room_37_rooftop',
  'room_45_yard',
  'room_51_containers',
  'room_57_gate',
]);

export function isMetalDeckRoom(roomId: RoomId): boolean {
  return METAL_DECK_ROOMS.has(roomId);
}

export function resolveRoomFootstepSurface(
  roomId: RoomId,
  opts?: { waterDrained?: boolean },
): SoundEffect {
  const spec = CAMPAIGN_ROOMS[roomId];
  if (!spec) return 'step_stone';

  // Explicit wooden planks, cabins, offices, and archive parquet (fixes room_54_plank over hasWater)
  if (WOOD_FLOOR_ROOMS.has(roomId)) {
    return 'step_wood';
  }

  // Steel railcars, gangways, catwalks, and hatch decks (paired with metal deck acoustic overtone)
  if (METAL_DECK_ROOMS.has(roomId)) {
    return 'step_gravel';
  }

  // Outdoor gravel yards, wet cobble streets/alleys, rooftops, and container yards
  if (GRAVEL_OR_GRATE_ROOMS.has(roomId)) {
    return 'step_gravel';
  }

  // Standing water channels / flooded interiors (recedes to damp stone once drained)
  if (spec.hasWater) {
    if (spec.theme === 'sewer' && opts?.waterDrained) {
      return 'step_stone';
    }
    if (spec.theme === 'dock' && spec.isOutdoor) {
      return 'step_stone';
    }
    return 'step_water';
  }

  // Remaining indoor L3 town rooms feature aged timber floors
  if (spec.theme === 'town' && !spec.isOutdoor) {
    return 'step_wood';
  }

  return 'step_stone';
}

interface BgmThemeConfig {
  droneHz: number;
  subHz: number;
  filterHz: number;
  notesHz: number[];
  stepIntervalMs: number;
  wave: OscillatorType;
  accentWave: OscillatorType;
  pulseDepth: number;
  loopable: boolean;
  tailFadeOutSec?: number;
  maxSteps?: number;
}

const BGM_TRACK_THEMES: Record<MusicTrackId, BgmThemeConfig> = {
  // Title: brooding title-screen drone, deep low hum, sparse decaying piano notes every ~6.5s, faint metallic bell/creak
  title: {
    droneHz: 36.71, // D1 deep brooding drone
    subHz: 55.0, // A1 unresolved fifth
    filterHz: 215,
    notesHz: [293.66, 329.63, 261.63, 220.0, 293.66, 349.23],
    stepIntervalMs: 6400,
    wave: 'sawtooth',
    accentWave: 'sine',
    pulseDepth: 0.08,
    loopable: true,
  },
  // L1 Prison: cold industrial drone, damp stone resonance, distant metal groan, slow low pulse
  prison: {
    droneHz: 55.0,
    subHz: 82.41,
    filterHz: 240,
    notesHz: [110, 130.81, 123.47, 98.0, 110, 146.83],
    stepIntervalMs: 2600,
    wave: 'sawtooth',
    accentWave: 'triangle',
    pulseDepth: 0.12,
    loopable: true,
  },
  // L2 Sewer: water & tunnel ambience, echoing drips, hollow pipe resonance, underwater low murmur
  sewer: {
    droneHz: 48.99,
    subHz: 73.42,
    filterHz: 210,
    notesHz: [146.83, 174.61, 164.81, 130.81, 196.0, 146.83],
    stepIntervalMs: 2300,
    wave: 'sine',
    accentWave: 'sine',
    pulseDepth: 0.15,
    loopable: true,
  },
  // L3 Town: melancholic empty-street wind, loose signboard creak, faint distant harmonic, dusty quiet
  town: {
    droneHz: 65.41,
    subHz: 98.0,
    filterHz: 310,
    notesHz: [261.63, 293.66, 311.13, 233.08, 196.0, 261.63],
    stepIntervalMs: 2950,
    wave: 'triangle',
    accentWave: 'sine',
    pulseDepth: 0.09,
    loopable: true,
  },
  // L4 Police: tense institutional corridor hum, fluorescent electrical buzz, cold sterile reverb
  police: {
    droneHz: 61.74,
    subHz: 92.5,
    filterHz: 360,
    notesHz: [123.47, 123.47, 146.83, 138.59, 123.47, 164.81],
    stepIntervalMs: 1750,
    wave: 'sawtooth',
    accentWave: 'triangle',
    pulseDepth: 0.2,
    loopable: true,
  },
  // L5 Train: steady mechanical rhythmic pulse, rail clatter underlay, carriage rumble, hydraulic hiss
  train: {
    droneHz: 58.27,
    subHz: 87.31,
    filterHz: 280,
    notesHz: [116.54, 116.54, 138.59, 116.54, 155.56, 138.59],
    stepIntervalMs: 1240,
    wave: 'sawtooth',
    accentWave: 'triangle',
    pulseDepth: 0.24,
    loopable: true,
  },
  // L6 Harbor: chains & water under drone, rope creak, gulf wind, wet metallic echoes
  harbor: {
    droneHz: 51.91,
    subHz: 77.78,
    filterHz: 270,
    notesHz: [155.56, 174.61, 196.0, 155.56, 207.65, 196.0],
    stepIntervalMs: 2150,
    wave: 'triangle',
    accentWave: 'sine',
    pulseDepth: 0.16,
    loopable: true,
  },
  // HIDDEN Archive: mysterious sparse dust, soft paper/wood undertone, bittersweet faint piano
  archive: {
    droneHz: 65.41,
    subHz: 130.81,
    filterHz: 460,
    notesHz: [523.25, 493.88, 392.0, 440.0, 587.33, 523.25, 659.25, 523.25],
    stepIntervalMs: 2200,
    wave: 'sine',
    accentWave: 'sine',
    pulseDepth: 0.07,
    loopable: true,
  },
  // Ending Normal: melancholic resolution, slow fading theme, open sad air, non-looping 2.0s tail fade-out
  ending_normal: {
    droneHz: 55.0, // A1
    subHz: 82.41, // E2 open fifth
    filterHz: 340,
    notesHz: [220.0, 261.63, 246.94, 196.0, 220.0, 164.81],
    stepIntervalMs: 2600,
    wave: 'triangle',
    accentWave: 'sine',
    pulseDepth: 0.06,
    loopable: false,
    tailFadeOutSec: 2.0,
    maxSteps: 6,
  },
  // Ending True: somber resolved finale, quiet revelation, warm dark low strings, non-looping 2.2s fade-out
  ending_true: {
    droneHz: 73.42, // D2 warm dark cello register
    subHz: 110.0, // A2
    filterHz: 420,
    notesHz: [146.83, 174.61, 220.0, 196.0, 164.81, 146.83, 220.0, 146.83],
    stepIntervalMs: 2400,
    wave: 'sawtooth',
    accentWave: 'triangle',
    pulseDepth: 0.05,
    loopable: false,
    tailFadeOutSec: 2.2,
    maxSteps: 8,
  },
};

const BGM_THEMES: Record<LevelId, BgmThemeConfig> = {
  L1: BGM_TRACK_THEMES.prison,
  L2: BGM_TRACK_THEMES.sewer,
  L3: BGM_TRACK_THEMES.town,
  L4: BGM_TRACK_THEMES.police,
  L5: BGM_TRACK_THEMES.train,
  L6: BGM_TRACK_THEMES.harbor,
  HIDDEN: BGM_TRACK_THEMES.archive,
};

interface AmbiencePresetConfig {
  filterType: BiquadFilterType;
  filterHz: number;
  q: number;
  gain: number;
  humHz: number;
  humGain: number;
}

const AMBIENCE_PRESETS: Record<AmbiencePresetId, AmbiencePresetConfig> = {
  prison_cell: { filterType: 'lowpass', filterHz: 280, q: 1.4, gain: 0.042, humHz: 54, humGain: 0.025 },
  prison_corridor: { filterType: 'bandpass', filterHz: 320, q: 1.8, gain: 0.048, humHz: 60, humGain: 0.032 },
  prison_yard: { filterType: 'bandpass', filterHz: 460, q: 0.9, gain: 0.056, humHz: 48, humGain: 0.018 },
  sewer_tunnel: { filterType: 'bandpass', filterHz: 240, q: 2.2, gain: 0.058, humHz: 45, humGain: 0.03 },
  sewer_flooded: { filterType: 'lowpass', filterHz: 360, q: 1.5, gain: 0.068, humHz: 42, humGain: 0.032 },
  town_alley: { filterType: 'bandpass', filterHz: 540, q: 0.8, gain: 0.054, humHz: 52, humGain: 0.012 },
  town_interior: { filterType: 'lowpass', filterHz: 260, q: 1.2, gain: 0.038, humHz: 50, humGain: 0.018 },
  precinct_hall: { filterType: 'bandpass', filterHz: 420, q: 1.6, gain: 0.044, humHz: 60, humGain: 0.036 },
  precinct_alarm: { filterType: 'bandpass', filterHz: 620, q: 2.1, gain: 0.052, humHz: 66, humGain: 0.038 },
  train_cabin: { filterType: 'lowpass', filterHz: 310, q: 1.7, gain: 0.064, humHz: 58, humGain: 0.042 },
  dock_harbor: { filterType: 'lowpass', filterHz: 480, q: 0.7, gain: 0.062, humHz: 44, humGain: 0.024 },
  archive_sanctuary: { filterType: 'lowpass', filterHz: 340, q: 1.1, gain: 0.032, humHz: 65, humGain: 0.022 },
};

interface ActiveFileTrackHandle {
  key: BgmTrackKey;
  source: AudioBufferSourceNode;
  gain: GainNode;
  baseGain: number;
  loop: boolean;
}

interface FadingFileTrackHandle {
  source: AudioBufferSourceNode;
  gain: GainNode;
  stopTimer: number;
}

const BGM_CROSSFADE_SEC = 1.8;
const BGM_DRONE_DEMOTE_SEC = 0.4;
const BGM_PAUSE_GAIN_FACTOR = 0.25;
const BGM_PAUSE_LOWPASS_HZ = 620;
const BGM_NORMAL_LOWPASS_HZ = 20000;

/**
 * 4-Layer WebAudio Engine (v7 + File-Based BGM):
 * - Layer 1: Base Ambience (12 presets)
 * - Layer 2: Local Spot Sounds (irregular drips, creaks, hum ticks)
 * - Layer 3: Distant Intermittent Events (irregular slams, footsteps, foghorn, rail clatter)
 * - Layer 4: File-based Ogg Vorbis BGM via AudioBufferSourceNode (10 tracks, lazy fetch/decode/cache,
 *            1.8s equal-power crossfade, seamless loopStart/loopEnd, automatic procedural drone fallback)
 * - Separate Event SFX Bus (42+ distinct interaction SFX)
 */
export class PrisonAudioEngine {
  private ctx: AudioContext | null = null;
  private visibilityGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private localBus: GainNode | null = null;
  private distantBus: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private bgmPauseFilter: BiquadFilterNode | null = null;
  private bgmPauseGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private ambienceRunning = false;
  private ambienceFilter: BiquadFilterNode | null = null;
  private ambienceNoiseGain: GainNode | null = null;
  private ambienceHumOsc: OscillatorNode | null = null;
  private ambienceHumGain: GainNode | null = null;

  private bgmDroneOsc: OscillatorNode | null = null;
  private bgmSubOsc: OscillatorNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private bgmDroneGain: GainNode | null = null;
  private proceduralDroneActive = false;

  // File-based BGM state
  private bgmBuffers = new Map<BgmTrackKey, AudioBuffer>();
  private bgmBufferPromises = new Map<BgmTrackKey, Promise<AudioBuffer | null>>();
  private failedBgmKeys = new Set<BgmTrackKey>();
  private activeFileTrack: ActiveFileTrackHandle | null = null;
  private fadingOutTracks = new Set<FadingFileTrackHandle>();
  private bgmRequestSeq = 0;
  private bgmMode: 'idle' | 'file' | 'procedural' = 'idle';
  private pendingBgmKey: BgmTrackKey | null = 'TITLE';
  private pendingForceRestart = false;
  private ambienceDuckFactor = 1.0;

  private currentLevel: LevelId = 'L1';
  private currentTrack: MusicTrackId = 'title';
  private currentBgmKey: BgmTrackKey = 'TITLE';
  private currentRoom: RoomId = 'room_01_cell';
  private currentPreset: AmbiencePresetId = 'prison_cell';
  private tensionBoost = 0; // 0..1 (e.g. near L6 main gate or archive bloom)
  private waterModulation = 0; // 0..1 (L2 water level filter shift)

  private isPausedState = false;
  private suspendedByVisibility = false;
  private disposed = false;

  private settings: UserSettings = { ...DEFAULT_USER_SETTINGS };
  private bgmStepIdx = 0;
  private bgmTimer: number | null = null;
  private localTimer: number | null = null;
  private distantTimer: number | null = null;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
    this.syncDiagnosticsAttributes();
  }

  private handleVisibilityChange = () => {
    if (this.disposed || !this.ctx) return;
    if (document.hidden) {
      if (this.ctx.state === 'running') {
        this.suspendedByVisibility = true;
        const now = this.ctx.currentTime;
        if (this.visibilityGain) {
          this.visibilityGain.gain.cancelScheduledValues(now);
          this.visibilityGain.gain.setTargetAtTime(0.0001, now, 0.02);
        }
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.suspendedByVisibility) {
      this.suspendedByVisibility = false;
      this.ctx
        .resume()
        .then(() => {
          if (this.disposed || !this.ctx || !this.visibilityGain) return;
          const now = this.ctx.currentTime;
          this.visibilityGain.gain.cancelScheduledValues(now);
          this.visibilityGain.gain.setTargetAtTime(1.0, now, 0.06);
          this.flushPendingBgm();
          this.syncDiagnosticsAttributes();
        })
        .catch(() => {});
    }
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.disposed) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.visibilityGain = this.ctx.createGain();
      this.visibilityGain.gain.value =
        typeof document !== 'undefined' && document.hidden ? 0.0001 : 1.0;
      this.visibilityGain.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.visibilityGain);

      this.ambienceBus = this.ctx.createGain();
      this.localBus = this.ctx.createGain();
      this.distantBus = this.ctx.createGain();
      this.bgmBus = this.ctx.createGain();
      this.bgmPauseFilter = this.ctx.createBiquadFilter();
      this.bgmPauseFilter.type = 'lowpass';
      this.bgmPauseFilter.Q.value = 0.7;
      this.bgmPauseFilter.frequency.value = this.isPausedState
        ? BGM_PAUSE_LOWPASS_HZ
        : BGM_NORMAL_LOWPASS_HZ;

      this.bgmPauseGain = this.ctx.createGain();
      this.bgmPauseGain.gain.value = this.isPausedState ? BGM_PAUSE_GAIN_FACTOR : 1.0;

      this.sfxBus = this.ctx.createGain();

      this.ambienceBus.connect(this.masterGain);
      this.localBus.connect(this.masterGain);
      this.distantBus.connect(this.masterGain);

      // File BGM & procedural fallback both route through bgmBus -> pause lowpass/gain -> masterGain
      this.bgmBus.connect(this.bgmPauseFilter);
      this.bgmPauseFilter.connect(this.bgmPauseGain);
      this.bgmPauseGain.connect(this.masterGain);

      this.sfxBus.connect(this.masterGain);

      this.applyBusVolumes();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended' && !(typeof document !== 'undefined' && document.hidden)) {
      this.ctx
        .resume()
        .then(() => {
          if (!this.disposed) {
            this.flushPendingBgm();
            this.syncDiagnosticsAttributes();
          }
        })
        .catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Call on the first user gesture (click / pointerdown / keydown) to unlock WebAudio
   * and immediately begin loading/playing any queued BGM track (e.g. TITLE).
   */
  unlockFromGesture(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'running') {
      this.flushPendingBgm();
      this.syncDiagnosticsAttributes();
      return true;
    }
    ctx
      .resume()
      .then(() => {
        if (!this.disposed) {
          this.flushPendingBgm();
          this.syncDiagnosticsAttributes();
        }
      })
      .catch(() => {});
    return true;
  }

  private flushPendingBgm() {
    if (!this.ctx || this.ctx.state !== 'running' || this.disposed) return;
    if (this.pendingBgmKey) {
      const key = this.pendingBgmKey;
      const force = this.pendingForceRestart;
      this.pendingBgmKey = null;
      this.pendingForceRestart = false;
      this.requestBgmTrack(key, force);
    }
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.4;
    }
    this.noiseBuffer = buf;
  }

  private getTargetBgmBusGain(): number {
    const bgmVol = this.settings.bgmEnabled ? this.settings.bgmVolume : 0;
    return bgmVol * 0.52;
  }

  private getTargetAmbienceBusGain(): number {
    const sfxVol = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
    const pauseFactor = this.isPausedState ? 0.25 : 1.0;
    return sfxVol * 0.88 * this.ambienceDuckFactor * pauseFactor;
  }

  private applyBusVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const sfxVol = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;
    const pauseAmbFactor = this.isPausedState ? 0.25 : 1.0;

    if (this.bgmBus) {
      this.bgmBus.gain.setTargetAtTime(this.getTargetBgmBusGain(), now, 0.14);
    }
    if (this.ambienceBus) {
      this.ambienceBus.gain.setTargetAtTime(this.getTargetAmbienceBusGain(), now, 0.14);
    }
    if (this.localBus) {
      this.localBus.gain.setTargetAtTime(sfxVol * 0.72 * pauseAmbFactor, now, 0.14);
    }
    if (this.distantBus) {
      this.distantBus.gain.setTargetAtTime(sfxVol * 0.65 * pauseAmbFactor, now, 0.14);
    }
    if (this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(sfxVol * 0.92, now, 0.06);
    }
  }

  applySettings(next: UserSettings) {
    this.settings = { ...next };
    this.applyBusVolumes();
  }

  setBgmEnabled(enabled: boolean) {
    this.settings = { ...this.settings, bgmEnabled: enabled };
    this.applyBusVolumes();
  }

  setSfxEnabled(enabled: boolean) {
    this.settings = { ...this.settings, sfxEnabled: enabled };
    this.applyBusVolumes();
  }

  setBgmVolume(vol: number) {
    this.settings = { ...this.settings, bgmVolume: Math.max(0, Math.min(1, vol)) };
    this.applyBusVolumes();
  }

  setSfxVolume(vol: number) {
    this.settings = { ...this.settings, sfxVolume: Math.max(0, Math.min(1, vol)) };
    this.applyBusVolumes();
  }

  /** Backward-compatible single mute toggle */
  toggleMute(): boolean {
    const anyOn = this.settings.bgmEnabled || this.settings.sfxEnabled;
    const nextEnabled = !anyOn;
    this.settings = {
      ...this.settings,
      bgmEnabled: nextEnabled,
      sfxEnabled: nextEnabled,
    };
    this.applyBusVolumes();
    return !nextEnabled;
  }

  isMuted(): boolean {
    return !this.settings.bgmEnabled && !this.settings.sfxEnabled;
  }

  /** Duck ambience & BGM briefly (0.3-0.5s) on alarm or sudden impact through shared bgmBus */
  duckForImpact(durationSec = 0.42) {
    if (!this.ctx || !this.bgmBus || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    const bgmTarget = this.getTargetBgmBusGain();
    const ambTarget = this.getTargetAmbienceBusGain();

    this.bgmBus.gain.cancelScheduledValues(now);
    this.bgmBus.gain.setTargetAtTime(bgmTarget * 0.2, now, 0.04);
    this.bgmBus.gain.setTargetAtTime(bgmTarget, now + durationSec, 0.18);

    this.ambienceBus.gain.cancelScheduledValues(now);
    this.ambienceBus.gain.setTargetAtTime(ambTarget * 0.3, now, 0.04);
    this.ambienceBus.gain.setTargetAtTime(ambTarget, now + durationSec, 0.18);
  }

  /** Backward-compatible alias for duckForImpact */
  duckAudio(durationSec = 0.42) {
    this.duckForImpact(durationSec);
  }

  /** Lazy-fetch, decode, and cache Ogg Vorbis AudioBuffer by track key */
  private loadBgmBuffer(key: BgmTrackKey): Promise<AudioBuffer | null> {
    const cached = this.bgmBuffers.get(key);
    if (cached) return Promise.resolve(cached);
    if (this.failedBgmKeys.has(key)) return Promise.resolve(null);

    const inflight = this.bgmBufferPromises.get(key);
    if (inflight) return inflight;

    const ctx = this.ctx;
    if (!ctx || typeof fetch === 'undefined') return Promise.resolve(null);

    const cfg = BGM_TRACKS[key];
    const url = resolveBgmAssetUrl(cfg.file);

    if (
      typeof window !== 'undefined' &&
      window.location &&
      (window.location.protocol === 'about:' ||
        window.location.protocol === 'data:' ||
        window.location.protocol === 'blob:' ||
        window.location.protocol === 'file:')
    ) {
      return Promise.resolve(null);
    }
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading BGM ${cfg.file}`);
        }
        return res.arrayBuffer();
      })
      .then((arr) => {
        if (this.disposed || !this.ctx) return null;
        return this.ctx.decodeAudioData(arr.slice(0));
      })
      .then((decoded) => {
        if (!decoded || this.disposed) return null;
        this.bgmBuffers.set(key, decoded);
        return decoded;
      })
      .catch((err) => {
        this.failedBgmKeys.add(key);
        if (typeof console !== 'undefined') {
          console.warn(`[BGM] Falling back to procedural drone for ${key}:`, err);
        }
        return null;
      })
      .finally(() => {
        this.bgmBufferPromises.delete(key);
      });

    this.bgmBufferPromises.set(key, promise);
    return promise;
  }

  /** Ramp procedural drone down to silence within <= 0.5s once file BGM is active */
  private demoteProceduralDrone() {
    this.proceduralDroneActive = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (!this.ctx || !this.bgmDroneGain) return;
    const now = this.ctx.currentTime;
    const current = Math.max(0.0001, this.bgmDroneGain.gain.value);
    this.bgmDroneGain.gain.cancelScheduledValues(now);
    this.bgmDroneGain.gain.setValueAtTime(current, now);
    this.bgmDroneGain.gain.linearRampToValueAtTime(0.0001, now + BGM_DRONE_DEMOTE_SEC);
    this.bgmDroneGain.gain.setValueAtTime(0, now + BGM_DRONE_DEMOTE_SEC + 0.02);
  }

  /** Stop and clean up any active or fading file track with equal-power fade-out */
  private fadeOutFileHandle(handle: ActiveFileTrackHandle, fadeSec: number) {
    if (!this.ctx) {
      try {
        handle.source.stop();
        handle.source.disconnect();
        handle.gain.disconnect();
      } catch {
        // Already stopped
      }
      return;
    }

    const now = this.ctx.currentTime;
    const dur = Math.max(0.04, fadeSec);
    const startGain = Math.max(0.0001, handle.gain.gain.value || handle.baseGain);

    handle.gain.gain.cancelScheduledValues(now);
    handle.gain.gain.setValueAtTime(startGain, now);
    if (dur >= 0.15) {
      handle.gain.gain.setValueCurveAtTime(
        createEqualPowerFadeCurve('out', 64, startGain),
        now,
        dur,
      );
    } else {
      handle.gain.gain.linearRampToValueAtTime(0.0001, now + dur);
    }

    const stopAt = now + dur + 0.05;
    try {
      handle.source.stop(stopAt);
    } catch {
      // Source may have already ended
    }

    const fadingEntry: FadingFileTrackHandle = {
      source: handle.source,
      gain: handle.gain,
      stopTimer: window.setTimeout(() => {
        this.fadingOutTracks.delete(fadingEntry);
        try {
          handle.source.disconnect();
          handle.gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        this.syncDiagnosticsAttributes();
      }, Math.ceil((dur + 0.12) * 1000)),
    };
    this.fadingOutTracks.add(fadingEntry);
  }

  /** Accelerate any previously fading-out tracks so two beds never overlap at high level */
  private accelerateStaleFades() {
    if (!this.ctx || this.fadingOutTracks.size === 0) return;
    const now = this.ctx.currentTime;
    this.fadingOutTracks.forEach((entry) => {
      try {
        const cur = Math.max(0.0001, entry.gain.gain.value);
        entry.gain.gain.cancelScheduledValues(now);
        entry.gain.gain.setValueAtTime(cur, now);
        entry.gain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
        entry.source.stop(now + 0.24);
      } catch {
        // Ignore already-stopped source
      }
    });
  }

  private applyAmbienceDuckForTrack(key: BgmTrackKey) {
    const cfg = BGM_TRACKS[key];
    this.ambienceDuckFactor = cfg.duckAmbienceFactor ?? 1.0;
    this.applyBusVolumes();
  }

  private requestBgmTrack(key: BgmTrackKey, forceRestart = false) {
    const cfg = BGM_TRACKS[key];
    const changed = key !== this.currentBgmKey || forceRestart;
    this.currentBgmKey = key;
    this.currentTrack = cfg.musicTrackId;

    if (!this.ctx || this.ctx.state !== 'running') {
      // Queue until first user gesture resumes AudioContext (never autoplay on load)
      this.pendingBgmKey = key;
      this.pendingForceRestart = forceRestart;
      this.syncDiagnosticsAttributes();
      return;
    }

    this.pendingBgmKey = null;
    this.pendingForceRestart = false;

    if (!changed && this.activeFileTrack && this.activeFileTrack.key === key && this.bgmMode === 'file') {
      this.demoteProceduralDrone();
      this.applyAmbienceDuckForTrack(key);
      this.syncDiagnosticsAttributes();
      return;
    }

    const seq = ++this.bgmRequestSeq;
    void this.transitionToFileTrack(key, seq, forceRestart);
  }

  private async transitionToFileTrack(key: BgmTrackKey, seq: number, forceRestart: boolean) {
    const buffer = await this.loadBgmBuffer(key);
    if (this.disposed || seq !== this.bgmRequestSeq || !this.ctx || !this.bgmBus) return;

    if (!buffer) {
      // 404 or codec failure: seamlessly fall back to procedural drone
      this.activateProceduralFallback(key, forceRestart);
      return;
    }

    const ctx = this.ctx;
    const cfg = BGM_TRACKS[key];
    const now = ctx.currentTime;

    const prevHandle = this.activeFileTrack;
    if (prevHandle && prevHandle.key === key && !forceRestart) {
      this.demoteProceduralDrone();
      this.applyAmbienceDuckForTrack(key);
      this.syncDiagnosticsAttributes();
      return;
    }

    this.accelerateStaleFades();

    const isEndingCue = !cfg.loop;
    const crossfadeSec = isEndingCue ? 1.2 : prevHandle ? BGM_CROSSFADE_SEC : 0.65;

    if (prevHandle) {
      this.activeFileTrack = null;
      this.fadeOutFileHandle(prevHandle, crossfadeSec);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    if (cfg.loop) {
      source.loop = true;
      source.loopStart = Math.max(0, cfg.loopStart ?? 0);
      source.loopEnd = Math.min(cfg.loopEnd ?? buffer.duration, buffer.duration);
    } else {
      source.loop = false;
    }

    const trackGain = ctx.createGain();
    const targetGain = cfg.defaultGain;
    trackGain.gain.setValueAtTime(0.0001, now);

    if (isEndingCue) {
      // Ending cues retain their original 1.0s baked head fade-in and 2.2s baked tail fade-out
      trackGain.gain.linearRampToValueAtTime(targetGain, now + 0.04);
    } else {
      trackGain.gain.setValueCurveAtTime(
        createEqualPowerFadeCurve('in', 64, targetGain),
        now,
        crossfadeSec,
      );
    }

    source.connect(trackGain);
    trackGain.connect(this.bgmBus);

    const handle: ActiveFileTrackHandle = {
      key,
      source,
      gain: trackGain,
      baseGain: targetGain,
      loop: cfg.loop,
    };

    source.onended = () => {
      if (this.activeFileTrack === handle) {
        this.activeFileTrack = null;
        if (!cfg.loop) {
          this.syncDiagnosticsAttributes();
        }
      }
      try {
        source.disconnect();
        trackGain.disconnect();
      } catch {
        // Already disconnected
      }
    };

    source.start(now);
    this.activeFileTrack = handle;
    this.bgmMode = 'file';
    this.demoteProceduralDrone();
    this.applyAmbienceDuckForTrack(key);
    this.syncDiagnosticsAttributes();
  }

  /** Intact procedural drone + motif fallback used ONLY if file fetch/decode fails */
  private activateProceduralFallback(key: BgmTrackKey, forceRestart: boolean) {
    if (!this.ctx || !this.bgmBus) return;
    if (this.activeFileTrack) {
      const prev = this.activeFileTrack;
      this.activeFileTrack = null;
      this.fadeOutFileHandle(prev, 0.8);
    }

    const trackId = BGM_KEY_TO_MUSIC_TRACK[key];
    this.bgmMode = 'procedural';
    this.proceduralDroneActive = true;
    this.ensureProceduralDroneNodes();

    const now = this.ctx.currentTime;
    const theme = BGM_TRACK_THEMES[trackId];
    if (this.bgmDroneOsc && this.bgmSubOsc && this.bgmFilter && this.bgmDroneGain) {
      this.bgmDroneGain.gain.cancelScheduledValues(now);
      this.bgmDroneGain.gain.setTargetAtTime(0.004, now, 0.08);
      this.bgmDroneOsc.type = theme.wave;
      this.bgmDroneOsc.frequency.setTargetAtTime(theme.droneHz, now + 0.14, 0.35);
      this.bgmSubOsc.frequency.setTargetAtTime(theme.subHz, now + 0.14, 0.35);
      const targetGain =
        trackId === 'title'
          ? 0.068 * 0.6
          : trackId === 'ending_true' || trackId === 'ending_normal'
            ? 0.072
            : 0.075 + this.tensionBoost * 0.045;
      this.bgmDroneGain.gain.setTargetAtTime(targetGain, now + 0.2, 0.42);
      const cutoff =
        theme.filterHz +
        this.tensionBoost * 180 -
        (trackId === 'sewer' ? this.waterModulation * 65 : 0);
      this.bgmFilter.frequency.setTargetAtTime(Math.max(120, cutoff), now, 0.5);
    }

    if (forceRestart || this.bgmTimer === null) {
      this.bgmStepIdx = 0;
      this.restartBgmScheduler();
    }
    this.applyAmbienceDuckForTrack(key);
    this.syncDiagnosticsAttributes();
  }

  private ensureProceduralDroneNodes() {
    if (!this.ctx || !this.bgmBus || this.bgmDroneOsc) return;
    const now = this.ctx.currentTime;
    const theme = BGM_TRACK_THEMES[this.currentTrack] || BGM_THEMES[this.currentLevel];

    const droneOsc = this.ctx.createOscillator();
    droneOsc.type = theme.wave;
    droneOsc.frequency.value = theme.droneHz;

    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = theme.subHz;

    const bgmFilter = this.ctx.createBiquadFilter();
    bgmFilter.type = 'lowpass';
    bgmFilter.frequency.value = theme.filterHz;
    bgmFilter.Q.value = 1.6;

    const droneGain = this.ctx.createGain();
    // Start silent; only raised if procedural fallback is explicitly activated
    droneGain.gain.setValueAtTime(0, now);

    droneOsc.connect(bgmFilter);
    subOsc.connect(bgmFilter);
    bgmFilter.connect(droneGain);
    droneGain.connect(this.bgmBus);
    droneOsc.start();
    subOsc.start();

    this.bgmDroneOsc = droneOsc;
    this.bgmSubOsc = subOsc;
    this.bgmFilter = bgmFilter;
    this.bgmDroneGain = droneGain;
  }

  /** Switch active music track across all 10 tracks (title, 7 chapters, normal/true endings) */
  setMusicTrack(trackId: MusicTrackId, forceRestart = false) {
    const key = MUSIC_TRACK_TO_BGM_KEY[trackId];
    this.requestBgmTrack(key, forceRestart);
  }

  /** Switch active BGM directly by BgmTrackKey ('TITLE' | 'L1'..'L6' | 'HIDDEN' | 'ENDING_NORMAL' | 'ENDING_TRUE') */
  setBgmTrack(key: BgmTrackKey, forceRestart = false) {
    this.requestBgmTrack(key, forceRestart);
  }

  getActiveTrackId(): MusicTrackId {
    return this.currentTrack;
  }

  getActiveBgmKey(): BgmTrackKey {
    return this.currentBgmKey;
  }

  getBgmDiagnostics(): BgmDiagnostics {
    return {
      trackKey: this.currentBgmKey,
      musicTrackId: this.currentTrack,
      mode: this.bgmMode,
      paused: this.isPausedState,
      contextState: this.ctx ? this.ctx.state : 'uninitialized',
      activeFileTrack: this.activeFileTrack ? this.activeFileTrack.key : null,
      activeFileLoop: this.activeFileTrack ? this.activeFileTrack.loop : null,
      activeFileGain: this.activeFileTrack ? this.activeFileTrack.baseGain : null,
      fadingOutCount: this.fadingOutTracks.size,
      droneActive: this.proceduralDroneActive,
      decodedTracks: Array.from(this.bgmBuffers.keys()),
    };
  }

  private syncDiagnosticsAttributes() {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.dataset.bgmTrack = this.currentBgmKey;
    document.body.dataset.bgmMode = this.bgmMode;
    document.body.dataset.bgmPaused = this.isPausedState ? 'true' : 'false';
    document.body.dataset.bgmDrone = this.proceduralDroneActive ? 'on' : 'off';
    document.body.dataset.bgmActiveLoop =
      this.activeFileTrack === null ? 'none' : this.activeFileTrack.loop ? 'true' : 'false';
  }

  /** Live-audition any of the 10 music tracks from the Production Spec UI */
  auditionMusicTrack(trackId: MusicTrackId) {
    this.unlockFromGesture();
    this.setPaused(false);
    this.setMusicTrack(trackId, true);
  }

  /** Live-audition any of the 12 ambient beds from the Production Spec UI */
  auditionAmbienceBed(presetId: AmbiencePresetId) {
    this.startAmbience();
    this.setPaused(false);
    this.currentPreset = presetId;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const preset = AMBIENCE_PRESETS[presetId];
    if (this.ambienceFilter) {
      this.ambienceFilter.type = preset.filterType;
      this.ambienceFilter.frequency.setTargetAtTime(preset.filterHz, now, 0.35);
      this.ambienceFilter.Q.setTargetAtTime(preset.q, now, 0.35);
    }
    if (this.ambienceNoiseGain) {
      this.ambienceNoiseGain.gain.setTargetAtTime(preset.gain * 1.25, now, 0.35);
    }
    if (this.ambienceHumOsc && this.ambienceHumGain) {
      this.ambienceHumOsc.frequency.setTargetAtTime(preset.humHz, now, 0.35);
      this.ambienceHumGain.gain.setTargetAtTime(preset.humGain * 1.15, now, 0.35);
    }
  }

  /** Update chapter BGM & ambience preset smoothly on room/chapter transitions */
  setRoomContext(
    levelId: LevelId,
    roomId: RoomId,
    opts?: { tensionBoost?: number; waterDrained?: boolean; trackOverride?: MusicTrackId },
  ) {
    this.currentLevel = levelId;
    this.currentRoom = roomId;
    this.currentPreset = resolveRoomAmbiencePreset(levelId, roomId);
    this.tensionBoost = Math.max(
      0,
      Math.min(1, opts?.tensionBoost ?? (roomId === 'room_57_gate' ? 0.85 : 0)),
    );
    this.waterModulation = opts?.waterDrained ? 0.65 : 0;

    const targetTrack = opts?.trackOverride ?? LEVEL_TO_MUSIC_TRACK[levelId];

    if (this.ctx && this.ambienceRunning) {
      const now = this.ctx.currentTime;
      const preset = AMBIENCE_PRESETS[this.currentPreset];
      if (this.ambienceFilter) {
        this.ambienceFilter.type = preset.filterType;
        const waterShift = levelId === 'L2' ? this.waterModulation * 160 : 0;
        this.ambienceFilter.frequency.setTargetAtTime(preset.filterHz + waterShift, now, 0.6);
        this.ambienceFilter.Q.setTargetAtTime(preset.q, now, 0.6);
      }
      if (this.ambienceNoiseGain) {
        this.ambienceNoiseGain.gain.setTargetAtTime(preset.gain, now, 0.6);
      }
      if (this.ambienceHumOsc && this.ambienceHumGain) {
        this.ambienceHumOsc.frequency.setTargetAtTime(preset.humHz, now, 0.6);
        this.ambienceHumGain.gain.setTargetAtTime(preset.humGain, now, 0.6);
      }
      if (this.proceduralDroneActive && this.bgmFilter) {
        const theme = BGM_TRACK_THEMES[targetTrack];
        const cutoff =
          theme.filterHz +
          this.tensionBoost * 180 -
          (targetTrack === 'sewer' ? this.waterModulation * 65 : 0);
        this.bgmFilter.frequency.setTargetAtTime(Math.max(120, cutoff), now, 0.5);
      }
    }

    this.setMusicTrack(targetTrack, false);
  }

  startAmbience() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambienceBus || !this.bgmBus || !this.noiseBuffer) return;

    if (!this.ambienceRunning) {
      this.ambienceRunning = true;
      const now = ctx.currentTime;
      const preset = AMBIENCE_PRESETS[this.currentPreset];

      // Layer 1: Continuous filtered brown-noise room tone + low structural hum
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      noiseSrc.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = preset.filterType;
      filter.frequency.value = preset.filterHz;
      filter.Q.value = preset.q;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(preset.gain, now + 0.06);

      noiseSrc.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.ambienceBus);
      noiseSrc.start();

      const humOsc = ctx.createOscillator();
      humOsc.type = 'sine';
      humOsc.frequency.value = preset.humHz;
      const humGain = ctx.createGain();
      humGain.gain.value = preset.humGain;
      humOsc.connect(humGain);
      humGain.connect(this.ambienceBus);
      humOsc.start();

      this.ambienceFilter = filter;
      this.ambienceNoiseGain = noiseGain;
      this.ambienceHumOsc = humOsc;
      this.ambienceHumGain = humGain;

      // Keep procedural drone oscillators ready at gain 0 as codec/404 fallback only
      this.ensureProceduralDroneNodes();
      this.scheduleNextLocalSound();
      this.scheduleNextDistantSound();
    }

    this.flushPendingBgm();
  }

  private restartBgmScheduler() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (!this.proceduralDroneActive) return;
    const theme = BGM_TRACK_THEMES[this.currentTrack] || BGM_THEMES[this.currentLevel];
    this.bgmTimer = window.setInterval(() => {
      if (
        !this.proceduralDroneActive ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        !this.settings.bgmEnabled ||
        !this.bgmBus
      ) {
        return;
      }
      this.triggerBgmMotifStep();
    }, theme.stepIntervalMs);
  }

  private triggerBgmMotifStep() {
    if (!this.proceduralDroneActive || !this.ctx || !this.bgmBus) return;
    const track = this.currentTrack;
    const theme = BGM_TRACK_THEMES[track] || BGM_THEMES[this.currentLevel];
    const now = this.ctx.currentTime;

    // Non-looping ending tracks fade out cleanly over 2.0-2.2s after completing their phrase
    if (!theme.loopable && theme.maxSteps && this.bgmStepIdx >= theme.maxSteps) {
      if (this.bgmTimer !== null) {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.bgmDroneGain) {
        const tailSec = theme.tailFadeOutSec ?? 2.0;
        this.bgmDroneGain.gain.cancelScheduledValues(now);
        this.bgmDroneGain.gain.setTargetAtTime(0.0001, now, tailSec * 0.36);
      }
      return;
    }

    const noteHz = theme.notesHz[this.bgmStepIdx % theme.notesHz.length];
    this.bgmStepIdx += 1;

    // Sparse organic silence gaps in prison/town/title so space breathes
    if ((track === 'prison' || track === 'town') && this.bgmStepIdx % 5 === 0) {
      return;
    }

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const flt = this.ctx.createBiquadFilter();
    osc.type = theme.accentWave;
    osc.frequency.setValueAtTime(noteHz, now);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(
      track === 'archive' || track === 'title'
        ? 1500
        : track === 'ending_true' || track === 'ending_normal'
          ? 920
          : 580 + this.tensionBoost * 340,
      now,
    );

    const peak =
      track === 'archive' || track === 'ending_true'
        ? 0.058
        : track === 'title'
          ? 0.052
          : track === 'police' || track === 'train'
            ? 0.044 + this.tensionBoost * 0.018
            : 0.038;
    const dur =
      track === 'title'
        ? 2.8
        : track === 'ending_true' || track === 'ending_normal'
          ? 2.4
          : track === 'archive'
            ? 1.75
            : track === 'train'
              ? 0.34
              : 1.05;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + (track === 'ending_true' ? 0.35 : 0.045));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.bgmBus);
    osc.start(now);
    osc.stop(now + dur + 0.08);

    // Title faint rusty bell harmonic on alternate cycles
    if (track === 'title' && this.bgmStepIdx % 2 === 0) {
      const bell = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(noteHz * 2.756, now + 0.25); // inharmonic iron overtone
      bg.gain.setValueAtTime(0.0001, now + 0.25);
      bg.gain.linearRampToValueAtTime(0.014, now + 0.32);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bell.connect(bg);
      bg.connect(this.bgmBus);
      bell.start(now + 0.25);
      bell.stop(now + 2.45);
    }

    // L5 train rail double-clack underlay (regulated mechanical groove, low dynamic)
    if (track === 'train' && this.bgmStepIdx % 2 === 0 && this.noiseBuffer) {
      this.playNoiseBurst(this.bgmBus, 0.028, 360, 0.04, 0.0);
      this.playNoiseBurst(this.bgmBus, 0.02, 310, 0.04, 0.16);
    }
  }

  /** Layer 2: Irregular local ambient spot sounds (water drips, wood creaks, fluorescent tick) */
  private scheduleNextLocalSound() {
    if (this.localTimer !== null) window.clearTimeout(this.localTimer);
    const delayMs = 2400 + Math.random() * 4800; // Irregular natural interval
    this.localTimer = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running' && this.settings.sfxEnabled && this.localBus) {
        this.triggerLocalSpotSound();
      }
      if (this.ambienceRunning) this.scheduleNextLocalSound();
    }, delayMs);
  }

  private triggerLocalSpotSound() {
    if (!this.ctx || !this.localBus) return;
    const now = this.ctx.currentTime;
    if (this.currentLevel === 'L2' || this.currentLevel === 'L1' || this.currentLevel === 'L6') {
      // Resonant water droplet plink
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const base = 780 + Math.random() * 420;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.065);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(g);
      g.connect(this.localBus);
      osc.start(now);
      osc.stop(now + 0.1);
    } else {
      // Dry wood/metal thermal creak
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 + Math.random() * 90, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.22);
      g.gain.setValueAtTime(0.032, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g);
      g.connect(this.localBus);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  }

  /** Layer 3: Irregular distant atmospheric events (far iron door, foghorn, distant rail) */
  private scheduleNextDistantSound() {
    if (this.distantTimer !== null) window.clearTimeout(this.distantTimer);
    const delayMs = 7500 + Math.random() * 9500;
    this.distantTimer = window.setTimeout(() => {
      if (this.ctx && this.ctx.state === 'running' && this.settings.sfxEnabled && this.distantBus) {
        this.triggerDistantEvent();
      }
      if (this.ambienceRunning) this.scheduleNextDistantSound();
    }, delayMs);
  }

  private triggerDistantEvent() {
    if (!this.ctx || !this.distantBus) return;
    const now = this.ctx.currentTime;
    if (this.currentLevel === 'L6') {
      // Distant harbor foghorn swell
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(92, now);
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 180;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.distantBus);
      osc.start(now);
      osc.stop(now + 2.3);
    } else {
      // Distant muted metallic slam / echo thud
      this.playNoiseBurst(this.distantBus, 0.055, 190, 0.26, 0);
    }
  }

  private playNoiseBurst(
    dest: AudioNode,
    gainPeak: number,
    filterHz: number,
    durationSec: number,
    delaySec = 0,
    filterType: BiquadFilterType = 'bandpass',
  ) {
    if (!this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime + delaySec;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(filterHz, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, gainPeak), now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(now);
    src.stop(now + durationSec + 0.02);
  }

  playFootstepForRoom(roomId?: RoomId, opts?: { waterDrained?: boolean }) {
    const targetRoom = roomId ?? this.currentRoom;
    const surface = resolveRoomFootstepSurface(targetRoom, opts);
    this.play(surface);

    // Layer a subtle hollow steel-plate resonance on railcar decks, gangways, and metal catwalks
    if (
      this.settings.sfxEnabled &&
      isMetalDeckRoom(targetRoom) &&
      this.ctx &&
      this.sfxBus
    ) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 250 + Math.random() * 35;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.085);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  play(effect: SoundEffect) {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const dest = this.sfxBus;
    const now = ctx.currentTime;

    const tone = (
      type: OscillatorType,
      fStart: number,
      fEnd: number,
      dur: number,
      gain: number,
      delay = 0,
    ) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fStart, now + delay);
      if (fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), now + delay + dur);
      }
      g.gain.setValueAtTime(Math.max(0.0001, gain), now + delay);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (effect) {
      // Footsteps by surface
      case 'step':
      case 'step_stone':
        tone('triangle', 98 + Math.random() * 14, 42, 0.068, 0.14);
        this.playNoiseBurst(dest, 0.07, 420, 0.05);
        break;
      case 'step_wood':
        tone('triangle', 155 + Math.random() * 18, 68, 0.085, 0.16);
        this.playNoiseBurst(dest, 0.06, 260, 0.07);
        break;
      case 'step_water':
        this.playNoiseBurst(dest, 0.16, 1250, 0.12, 0, 'bandpass');
        tone('sine', 240, 120, 0.08, 0.08);
        break;
      case 'step_gravel':
        this.playNoiseBurst(dest, 0.14, 1850, 0.09, 0, 'highpass');
        tone('triangle', 110, 58, 0.055, 0.09);
        break;

      // Pickups
      case 'pickup':
      case 'pickup_small':
        tone('triangle', 460, 680, 0.11, 0.16);
        tone('sine', 740, 880, 0.08, 0.1, 0.05);
        break;
      case 'pickup_metal':
      case 'metal_key_jingle':
        tone('triangle', 1180, 920, 0.09, 0.12);
        tone('sine', 1680, 1420, 0.12, 0.1, 0.045);
        break;

      // Paper & Cloth
      case 'paper':
      case 'paper_note':
        this.playNoiseBurst(dest, 0.13, 1950, 0.13, 0, 'bandpass');
        tone('sine', 1350, 900, 0.06, 0.05);
        break;
      case 'paper_tear':
        this.playNoiseBurst(dest, 0.19, 2600, 0.19, 0, 'highpass');
        break;
      case 'cloth_rustle':
      case 'mat_roll':
        this.playNoiseBurst(dest, 0.15, 720, 0.24, 0, 'lowpass');
        tone('triangle', 165, 110, 0.2, 0.07);
        break;

      // Wood
      case 'wood_open':
      case 'wood_drawer':
      case 'wood_board_lift':
        tone('sawtooth', 142, 74, 0.22, 0.15);
        this.playNoiseBurst(dest, 0.09, 360, 0.18);
        break;
      case 'wood_creak':
        tone('sawtooth', 220, 145, 0.34, 0.12);
        tone('triangle', 270, 185, 0.28, 0.08, 0.06);
        break;
      case 'wood_crate_lid':
        tone('triangle', 190, 85, 0.16, 0.18);
        this.playNoiseBurst(dest, 0.14, 520, 0.14, 0.04);
        break;
      case 'wood_knock':
        tone('triangle', 280, 140, 0.06, 0.18);
        tone('triangle', 260, 130, 0.06, 0.14, 0.11);
        break;

      // Metal & Doors
      case 'metal_open':
      case 'door_heavy':
        tone('sawtooth', 196, 118, 0.3, 0.15);
        this.playNoiseBurst(dest, 0.12, 680, 0.24);
        break;
      case 'metal_clank':
      case 'metal_latch':
        tone('square', 520, 290, 0.09, 0.12);
        tone('triangle', 920, 480, 0.11, 0.1, 0.02);
        break;
      case 'metal_chain':
      case 'hoist_chain':
        for (let i = 0; i < 4; i++) {
          tone('triangle', 980 + i * 110, 620, 0.07, 0.1, i * 0.065);
        }
        this.playNoiseBurst(dest, 0.11, 1400, 0.26);
        break;
      case 'metal_scrape':
      case 'metal_bar_rattle':
        this.playNoiseBurst(dest, 0.15, 1650, 0.22);
        tone('sawtooth', 320, 240, 0.18, 0.1);
        break;

      // Water
      case 'water_drip':
        tone('sine', 920, 1480, 0.07, 0.12);
        break;
      case 'water_splash':
      case 'water_slosh':
        this.playNoiseBurst(dest, 0.22, 980, 0.26);
        break;
      case 'water_valve':
        tone('sawtooth', 180, 128, 0.28, 0.14);
        this.playNoiseBurst(dest, 0.14, 1100, 0.28, 0.08);
        break;
      case 'water_flush':
        this.playNoiseBurst(dest, 0.22, 620, 0.55, 0, 'lowpass');
        break;

      // Locks, Keypads & Mechanisms
      case 'locked':
      case 'fail_thud':
        tone('square', 136, 98, 0.12, 0.13);
        tone('square', 112, 84, 0.1, 0.11, 0.09);
        break;
      case 'unlock':
      case 'keypad_ok':
        tone('triangle', 392, 523.25, 0.1, 0.16);
        tone('triangle', 523.25, 659.25, 0.14, 0.16, 0.085);
        break;
      case 'keypad_press':
        tone('sine', 860, 860, 0.045, 0.12);
        break;
      case 'keypad_err':
        tone('sawtooth', 195, 150, 0.16, 0.15);
        tone('sawtooth', 160, 120, 0.18, 0.14, 0.12);
        break;
      case 'switch':
      case 'lever_pull':
        tone('square', 420, 260, 0.07, 0.14);
        tone('triangle', 220, 140, 0.09, 0.12, 0.04);
        break;
      case 'electric_breaker':
        tone('square', 340, 180, 0.08, 0.16);
        this.playNoiseBurst(dest, 0.16, 2200, 0.14, 0.03);
        break;
      case 'electric_spark':
        this.playNoiseBurst(dest, 0.2, 3200, 0.11, 0, 'highpass');
        break;
      case 'electric_hum':
        tone('sawtooth', 120, 118, 0.35, 0.09);
        break;
      case 'card_beep':
        tone('sine', 1240, 1240, 0.06, 0.14);
        tone('sine', 1620, 1620, 0.08, 0.12, 0.075);
        break;
      case 'cut':
        tone('sawtooth', 760, 210, 0.12, 0.17);
        this.playNoiseBurst(dest, 0.16, 2100, 0.1);
        break;
      case 'pry_brick':
        this.playNoiseBurst(dest, 0.24, 480, 0.26);
        tone('triangle', 145, 62, 0.22, 0.18);
        break;
      case 'niche_open':
        this.playNoiseBurst(dest, 0.16, 560, 0.2);
        tone('triangle', 240, 360, 0.14, 0.14, 0.06);
        break;
      case 'relic_place':
      case 'archive_chime':
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
          tone('sine', freq, freq, 0.48, 0.14, idx * 0.09);
        });
        break;
      case 'alarm':
        this.duckForImpact(0.45);
        for (let i = 0; i < 3; i++) {
          tone('sawtooth', 540, 420, 0.15, 0.2, i * 0.18);
        }
        break;
      case 'victory':
        [293.66, 369.99, 440, 587.33, 739.99].forEach((freq, idx) => {
          tone('triangle', freq, freq, 0.55, 0.16, idx * 0.11);
        });
        break;
      case 'forensic_pulse':
        tone('sine', 168, 520, 0.42, 0.14, 0);
        tone('triangle', 336, 184, 0.65, 0.11, 0.08);
        tone('sine', 740, 680, 0.38, 0.06, 0.14);
        break;
      case 'shutter':
        tone('square', 920, 240, 0.045, 0.12, 0);
        tone('triangle', 540, 180, 0.06, 0.1, 0.055);
        break;
      case 'achievement_unlock':
        [392.0, 493.88, 587.33, 783.99].forEach((freq, idx) => {
          tone('triangle', freq, freq * 1.003, 0.36, 0.13, idx * 0.075);
        });
        break;
      case 'uv_switch':
        tone('square', 780, 1180, 0.04, 0.09, 0);
        tone('sine', 420, 640, 0.14, 0.07, 0.035);
        break;
    }
  }

  /** Duck BGM to ~25% + 620Hz lowpass on pause without stopping playback; restore on resume */
  setPaused(paused: boolean) {
    this.isPausedState = paused;
    this.syncDiagnosticsAttributes();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.bgmPauseGain) {
      this.bgmPauseGain.gain.setTargetAtTime(
        paused ? BGM_PAUSE_GAIN_FACTOR : 1.0,
        now,
        0.16,
      );
    }
    if (this.bgmPauseFilter) {
      this.bgmPauseFilter.frequency.setTargetAtTime(
        paused ? BGM_PAUSE_LOWPASS_HZ : BGM_NORMAL_LOWPASS_HZ,
        now,
        0.16,
      );
    }
    this.applyBusVolumes();
  }

  dispose() {
    this.disposed = true;
    this.ambienceRunning = false;
    this.proceduralDroneActive = false;
    this.bgmRequestSeq += 1;

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (this.bgmTimer !== null) window.clearInterval(this.bgmTimer);
    if (this.localTimer !== null) window.clearTimeout(this.localTimer);
    if (this.distantTimer !== null) window.clearTimeout(this.distantTimer);
    this.bgmTimer = null;
    this.localTimer = null;
    this.distantTimer = null;

    if (this.activeFileTrack) {
      try {
        this.activeFileTrack.source.onended = null;
        this.activeFileTrack.source.stop();
        this.activeFileTrack.source.disconnect();
        this.activeFileTrack.gain.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.activeFileTrack = null;
    }

    this.fadingOutTracks.forEach((entry) => {
      window.clearTimeout(entry.stopTimer);
      try {
        entry.source.stop();
        entry.source.disconnect();
        entry.gain.disconnect();
      } catch {
        // Ignore already-stopped source
      }
    });
    this.fadingOutTracks.clear();

    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const PrisonAudio = PrisonAudioEngine;

