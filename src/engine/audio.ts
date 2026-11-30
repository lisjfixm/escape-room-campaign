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

export function resolveRoomFootstepSurface(roomId: RoomId): SoundEffect {
  const spec = CAMPAIGN_ROOMS[roomId];
  if (!spec) return 'step_stone';
  if (spec.hasWater) return 'step_water';
  if (spec.isOutdoor && (spec.theme === 'prison' || spec.theme === 'town' || spec.theme === 'train')) {
    return 'step_gravel';
  }
  if (spec.theme === 'town' || spec.theme === 'archive' || roomId === 'room_54_plank') {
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
}

const BGM_THEMES: Record<LevelId, BgmThemeConfig> = {
  // L1 監獄：低沉長音＋間歇金屬共振＋遠處滴水
  L1: {
    droneHz: 55.0,
    subHz: 82.41,
    filterHz: 240,
    notesHz: [110, 130.81, 123.47, 98.0, 110, 146.83],
    stepIntervalMs: 2400,
    wave: 'sawtooth',
    accentWave: 'triangle',
    pulseDepth: 0.12,
  },
  // L2 下水道：水滴迴響＋管內低頻共鳴＋水壓低通變化
  L2: {
    droneHz: 48.99,
    subHz: 73.42,
    filterHz: 210,
    notesHz: [146.83, 174.61, 164.81, 130.81, 196.0, 146.83],
    stepIntervalMs: 2100,
    wave: 'sine',
    accentWave: 'sine',
    pulseDepth: 0.16,
  },
  // L3 廢棄小鎮：低風聲＋稀疏空靈鋼琴／撥弦單音
  L3: {
    droneHz: 65.41,
    subHz: 98.0,
    filterHz: 320,
    notesHz: [261.63, 293.66, 311.13, 233.08, 196.0, 261.63],
    stepIntervalMs: 2650,
    wave: 'triangle',
    accentWave: 'sine',
    pulseDepth: 0.1,
  },
  // L4 警署大樓：規律低壓脈衝＋訊號雜訊感
  L4: {
    droneHz: 61.74,
    subHz: 92.5,
    filterHz: 380,
    notesHz: [123.47, 123.47, 146.83, 138.59, 123.47, 164.81],
    stepIntervalMs: 1450,
    wave: 'sawtooth',
    accentWave: 'square',
    pulseDepth: 0.24,
  },
  // L5 貨運列車：低速軌道節律＋輪對節拍感＋車廂低鳴
  L5: {
    droneHz: 58.27,
    subHz: 87.31,
    filterHz: 290,
    notesHz: [116.54, 116.54, 138.59, 116.54, 155.56, 138.59],
    stepIntervalMs: 1180,
    wave: 'sawtooth',
    accentWave: 'triangle',
    pulseDepth: 0.28,
  },
  // L6 碼頭倉庫：海風長音＋低沉浪潮感（近大閘門增厚）
  L6: {
    droneHz: 51.91,
    subHz: 77.78,
    filterHz: 280,
    notesHz: [155.56, 174.61, 196.0, 155.56, 207.65, 196.0],
    stepIntervalMs: 1950,
    wave: 'triangle',
    accentWave: 'sine',
    pulseDepth: 0.18,
  },
  // HIDDEN 隱藏檔案室：極簡鋼琴／音樂盒單音＋空靈共鳴（真結局展開）
  HIDDEN: {
    droneHz: 65.41,
    subHz: 130.81,
    filterHz: 520,
    notesHz: [523.25, 493.88, 392.0, 440.0, 587.33, 523.25, 659.25, 523.25],
    stepIntervalMs: 1800,
    wave: 'sine',
    accentWave: 'sine',
    pulseDepth: 0.08,
  },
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

/**
 * 4-Layer Procedural WebAudio Engine (v7):
 * - Layer 1: Base Ambience (12 presets)
 * - Layer 2: Local Spot Sounds (irregular drips, creaks, hum ticks)
 * - Layer 3: Distant Intermittent Events (irregular slams, footsteps, foghorn, rail clatter)
 * - Layer 4: 7-Chapter Procedural BGM Theme Curve (crossfade + L2 lowpass + L4 ducking + L6 tension + HIDDEN bloom)
 * - Separate Event SFX Bus (42+ distinct interaction SFX)
 */
export class PrisonAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private localBus: GainNode | null = null;
  private distantBus: GainNode | null = null;
  private bgmBus: GainNode | null = null;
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

  private currentLevel: LevelId = 'L1';
  private currentRoom: RoomId = 'room_01_cell';
  private currentPreset: AmbiencePresetId = 'prison_cell';
  private tensionBoost = 0; // 0..1 (e.g. near L6 main gate or archive bloom)
  private waterModulation = 0; // 0..1 (L2 water level filter shift)

  private settings: UserSettings = { ...DEFAULT_USER_SETTINGS };
  private bgmStepIdx = 0;
  private bgmTimer: number | null = null;
  private localTimer: number | null = null;
  private distantTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.ambienceBus = this.ctx.createGain();
      this.localBus = this.ctx.createGain();
      this.distantBus = this.ctx.createGain();
      this.bgmBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();

      this.ambienceBus.connect(this.masterGain);
      this.localBus.connect(this.masterGain);
      this.distantBus.connect(this.masterGain);
      this.bgmBus.connect(this.masterGain);
      this.sfxBus.connect(this.masterGain);

      this.applyBusVolumes();
      this.createNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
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

  private applyBusVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const bgmVol = this.settings.bgmEnabled ? this.settings.bgmVolume : 0;
    const sfxVol = this.settings.sfxEnabled ? this.settings.sfxVolume : 0;

    if (this.bgmBus) {
      this.bgmBus.gain.setTargetAtTime(bgmVol * 0.52, now, 0.14);
    }
    if (this.ambienceBus) {
      this.ambienceBus.gain.setTargetAtTime(sfxVol * 0.88, now, 0.14);
    }
    if (this.localBus) {
      this.localBus.gain.setTargetAtTime(sfxVol * 0.72, now, 0.14);
    }
    if (this.distantBus) {
      this.distantBus.gain.setTargetAtTime(sfxVol * 0.65, now, 0.14);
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

  /** Duck ambience & BGM briefly (0.3-0.5s) on alarm or sudden impact */
  duckAudio(durationSec = 0.42) {
    if (!this.ctx || !this.bgmBus || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    const bgmTarget = this.settings.bgmEnabled ? this.settings.bgmVolume * 0.52 : 0;
    const ambTarget = this.settings.sfxEnabled ? this.settings.sfxVolume * 0.88 : 0;

    this.bgmBus.gain.cancelScheduledValues(now);
    this.bgmBus.gain.setTargetAtTime(bgmTarget * 0.2, now, 0.04);
    this.bgmBus.gain.setTargetAtTime(bgmTarget, now + durationSec, 0.18);

    this.ambienceBus.gain.cancelScheduledValues(now);
    this.ambienceBus.gain.setTargetAtTime(ambTarget * 0.3, now, 0.04);
    this.ambienceBus.gain.setTargetAtTime(ambTarget, now + durationSec, 0.18);
  }

  /** Update chapter BGM curve & ambience preset smoothly on room/chapter transitions */
  setRoomContext(
    levelId: LevelId,
    roomId: RoomId,
    opts?: { tensionBoost?: number; waterDrained?: boolean },
  ) {
    const changedLevel = levelId !== this.currentLevel;
    this.currentLevel = levelId;
    this.currentRoom = roomId;
    this.currentPreset = resolveRoomAmbiencePreset(levelId, roomId);
    this.tensionBoost = Math.max(0, Math.min(1, opts?.tensionBoost ?? (roomId === 'room_57_gate' ? 0.85 : 0)));
    this.waterModulation = opts?.waterDrained ? 0.65 : 0;

    if (!this.ctx || !this.ambienceRunning) return;
    const now = this.ctx.currentTime;

    // Crossfade ambience preset parameters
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

    // Crossfade BGM theme drone & timbre
    const theme = BGM_THEMES[levelId];
    if (this.bgmDroneOsc && this.bgmSubOsc && this.bgmFilter && this.bgmDroneGain) {
      if (changedLevel) {
        this.bgmDroneGain.gain.setTargetAtTime(0.008, now, 0.22);
        this.bgmDroneOsc.type = theme.wave;
        this.bgmDroneOsc.frequency.setTargetAtTime(theme.droneHz, now + 0.18, 0.4);
        this.bgmSubOsc.frequency.setTargetAtTime(theme.subHz, now + 0.18, 0.4);
        this.bgmDroneGain.gain.setTargetAtTime(0.075 + this.tensionBoost * 0.045, now + 0.35, 0.5);
      } else {
        this.bgmDroneGain.gain.setTargetAtTime(0.075 + this.tensionBoost * 0.045, now, 0.45);
      }
      const cutoff =
        theme.filterHz +
        this.tensionBoost * 180 -
        (levelId === 'L2' ? this.waterModulation * 65 : 0);
      this.bgmFilter.frequency.setTargetAtTime(Math.max(120, cutoff), now, 0.5);
    }

    if (changedLevel) {
      this.bgmStepIdx = 0;
      this.restartBgmScheduler();
    }
  }

  startAmbience() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambienceRunning || !this.ambienceBus || !this.bgmBus || !this.noiseBuffer) return;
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
    noiseGain.gain.linearRampToValueAtTime(preset.gain, now + 1.0);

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

    // Layer 4: Procedural 7-Chapter BGM Drone Bed
    const theme = BGM_THEMES[this.currentLevel];
    const droneOsc = ctx.createOscillator();
    droneOsc.type = theme.wave;
    droneOsc.frequency.value = theme.droneHz;

    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.value = theme.subHz;

    const bgmFilter = ctx.createBiquadFilter();
    bgmFilter.type = 'lowpass';
    bgmFilter.frequency.value = theme.filterHz;
    bgmFilter.Q.value = 1.6;

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.001, now);
    droneGain.gain.linearRampToValueAtTime(0.075, now + 1.4);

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

    this.restartBgmScheduler();
    this.scheduleNextLocalSound();
    this.scheduleNextDistantSound();
  }

  private restartBgmScheduler() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    const theme = BGM_THEMES[this.currentLevel];
    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.settings.bgmEnabled || !this.bgmBus) {
        return;
      }
      this.triggerBgmMotifStep();
    }, theme.stepIntervalMs);
  }

  private triggerBgmMotifStep() {
    if (!this.ctx || !this.bgmBus) return;
    const theme = BGM_THEMES[this.currentLevel];
    const now = this.ctx.currentTime;
    const noteHz = theme.notesHz[this.bgmStepIdx % theme.notesHz.length];
    this.bgmStepIdx += 1;

    // Subtle organic skip in L1/L3 so motif feels sparse and haunting
    if ((this.currentLevel === 'L1' || this.currentLevel === 'L3') && this.bgmStepIdx % 5 === 0) {
      return;
    }

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const flt = this.ctx.createBiquadFilter();
    osc.type = theme.accentWave;
    osc.frequency.setValueAtTime(noteHz, now);

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(
      this.currentLevel === 'HIDDEN' ? 1800 : 620 + this.tensionBoost * 380,
      now,
    );

    const peak =
      this.currentLevel === 'HIDDEN'
        ? 0.065
        : this.currentLevel === 'L4' || this.currentLevel === 'L5'
          ? 0.048 + this.tensionBoost * 0.02
          : 0.042;
    const dur = this.currentLevel === 'HIDDEN' ? 1.55 : this.currentLevel === 'L5' ? 0.34 : 0.95;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.bgmBus);
    osc.start(now);
    osc.stop(now + dur + 0.05);

    // L5 train rail double-clack pulse
    if (this.currentLevel === 'L5' && this.bgmStepIdx % 2 === 0 && this.noiseBuffer) {
      this.playNoiseBurst(this.bgmBus, 0.035, 380, 0.04, 0.0);
      this.playNoiseBurst(this.bgmBus, 0.025, 320, 0.04, 0.16);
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

  playFootstepForRoom(roomId?: RoomId) {
    const surface = resolveRoomFootstepSurface(roomId ?? this.currentRoom);
    this.play(surface);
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
        this.duckAudio(0.45);
        for (let i = 0; i < 3; i++) {
          tone('sawtooth', 540, 420, 0.15, 0.2, i * 0.18);
        }
        break;
      case 'victory':
        [293.66, 369.99, 440, 587.33, 739.99].forEach((freq, idx) => {
          tone('triangle', freq, freq, 0.55, 0.16, idx * 0.11);
        });
        break;
    }
  }

  setPaused(paused: boolean) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(paused ? 0.16 : 0.85, now, 0.15);
  }

  dispose() {
    this.ambienceRunning = false;
    if (this.bgmTimer !== null) window.clearInterval(this.bgmTimer);
    if (this.localTimer !== null) window.clearTimeout(this.localTimer);
    if (this.distantTimer !== null) window.clearTimeout(this.distantTimer);
    this.bgmTimer = null;
    this.localTimer = null;
    this.distantTimer = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const PrisonAudio = PrisonAudioEngine;

