import {
  applyEndingTailFadeOut,
  applyEqualPowerLoopCrossfade,
  applyHeadFadeIn,
  encodeStereoWavPcm16,
  MASTER_SAMPLE_RATE,
  normalizeRestrainedPeak,
  StereoPcmBuffer,
} from '../game/audioMastering';
import {
  AMBIENT_BED_SPECS,
  AmbientBedCanonicalId,
  MUSIC_TRACK_SPECS,
  SFX_ASSET_SPECS,
} from '../game/productionManifest';
import { SoundEffect } from '../game/types';
import { MusicTrackId } from './audio';

/**
 * Offline 44.1 kHz Stereo Master Exporter for the Horror Escape-Room Audio Suite.
 * Synthesizes loop-ready 44.1 kHz stereo WAV masters (ready for 128-160 kbps Ogg Vorbis encoding)
 * using OfflineAudioContext + equal-power A-B seam crossfades / natural ending fade-outs.
 */

interface OfflineTrackRecipe {
  droneHz: number;
  subHz: number;
  filterHz: number;
  notesHz: number[];
  stepSec: number;
  wave: OscillatorType;
  accentWave: OscillatorType;
  loopable: boolean;
  renderDurationSec: number;
  tailFadeOutSec?: number;
}

const OFFLINE_TRACK_RECIPES: Record<MusicTrackId, OfflineTrackRecipe> = {
  title: {
    droneHz: 36.71,
    subHz: 55.0,
    filterHz: 215,
    notesHz: [293.66, 329.63, 261.63, 220.0],
    stepSec: 6.0,
    wave: 'sawtooth',
    accentWave: 'sine',
    loopable: true,
    renderDurationSec: 24,
  },
  prison: {
    droneHz: 55.0,
    subHz: 82.41,
    filterHz: 240,
    notesHz: [110, 130.81, 123.47, 98.0, 110, 146.83],
    stepSec: 2.5,
    wave: 'sawtooth',
    accentWave: 'triangle',
    loopable: true,
    renderDurationSec: 15,
  },
  sewer: {
    droneHz: 48.99,
    subHz: 73.42,
    filterHz: 210,
    notesHz: [146.83, 174.61, 164.81, 130.81, 196.0, 146.83],
    stepSec: 2.4,
    wave: 'sine',
    accentWave: 'sine',
    loopable: true,
    renderDurationSec: 14.4,
  },
  town: {
    droneHz: 65.41,
    subHz: 98.0,
    filterHz: 310,
    notesHz: [261.63, 293.66, 311.13, 233.08, 196.0, 261.63],
    stepSec: 2.8,
    wave: 'triangle',
    accentWave: 'sine',
    loopable: true,
    renderDurationSec: 16.8,
  },
  police: {
    droneHz: 61.74,
    subHz: 92.5,
    filterHz: 360,
    notesHz: [123.47, 123.47, 146.83, 138.59, 123.47, 164.81],
    stepSec: 1.8,
    wave: 'sawtooth',
    accentWave: 'triangle',
    loopable: true,
    renderDurationSec: 14.4,
  },
  train: {
    droneHz: 58.27,
    subHz: 87.31,
    filterHz: 280,
    notesHz: [116.54, 116.54, 138.59, 116.54, 155.56, 138.59],
    stepSec: 1.25,
    wave: 'sawtooth',
    accentWave: 'triangle',
    loopable: true,
    renderDurationSec: 15,
  },
  harbor: {
    droneHz: 51.91,
    subHz: 77.78,
    filterHz: 270,
    notesHz: [155.56, 174.61, 196.0, 155.56, 207.65, 196.0],
    stepSec: 2.2,
    wave: 'triangle',
    accentWave: 'sine',
    loopable: true,
    renderDurationSec: 13.2,
  },
  archive: {
    droneHz: 65.41,
    subHz: 130.81,
    filterHz: 460,
    notesHz: [523.25, 493.88, 392.0, 440.0, 587.33, 523.25],
    stepSec: 2.2,
    wave: 'sine',
    accentWave: 'sine',
    loopable: true,
    renderDurationSec: 13.2,
  },
  ending_normal: {
    droneHz: 55.0,
    subHz: 82.41,
    filterHz: 340,
    notesHz: [220.0, 261.63, 246.94, 196.0, 220.0, 164.81],
    stepSec: 2.6,
    wave: 'triangle',
    accentWave: 'sine',
    loopable: false,
    renderDurationSec: 18,
    tailFadeOutSec: 2.0,
  },
  ending_true: {
    droneHz: 73.42,
    subHz: 110.0,
    filterHz: 420,
    notesHz: [146.83, 174.61, 220.0, 196.0, 164.81, 146.83, 220.0, 146.83],
    stepSec: 2.4,
    wave: 'sawtooth',
    accentWave: 'triangle',
    loopable: false,
    renderDurationSec: 22,
    tailFadeOutSec: 2.2,
  },
};

function createDeterministicNoiseBuffer(ctx: BaseAudioContext, seconds: number, seed: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, length, ctx.sampleRate);
  let state = seed >>> 0 || 1234567;
  const nextRand = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = nextRand() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 3.1;
    }
  }
  return buf;
}

function toStereoPcm(audioBuffer: AudioBuffer): StereoPcmBuffer {
  return {
    sampleRate: audioBuffer.sampleRate,
    left: new Float32Array(audioBuffer.getChannelData(0)),
    right: new Float32Array(
      audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : audioBuffer.getChannelData(0),
    ),
  };
}

function triggerWavDownload(wavArrayBuffer: ArrayBuffer, filename: string) {
  const blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Renders and downloads a mastered 44.1 kHz stereo WAV for any of the 10 Music Tracks.
 */
export async function exportMasteredMusicTrackWav(trackId: MusicTrackId): Promise<{
  filename: string;
  durationSec: number;
  bytes: number;
}> {
  const recipe = OFFLINE_TRACK_RECIPES[trackId];
  const spec = MUSIC_TRACK_SPECS.find((t) => t.id === trackId);
  const crossfadeSec = recipe.loopable ? 0.2 : 0;
  const totalSec = recipe.renderDurationSec + crossfadeSec;
  const totalFrames = Math.ceil(totalSec * MASTER_SAMPLE_RATE);

  const ctx = new OfflineAudioContext(2, totalFrames, MASTER_SAMPLE_RATE);

  // Subtle stereo drone (left/right slight detune for spacious horror room air)
  const masterFilter = ctx.createBiquadFilter();
  masterFilter.type = 'lowpass';
  masterFilter.frequency.value = recipe.filterHz;
  masterFilter.Q.value = 1.35;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.55;
  masterFilter.connect(masterGain);
  masterGain.connect(ctx.destination);

  const droneL = ctx.createOscillator();
  const droneR = ctx.createOscillator();
  droneL.type = recipe.wave;
  droneR.type = recipe.wave;
  droneL.frequency.value = recipe.droneHz;
  droneR.frequency.value = recipe.droneHz * 1.004;

  const panL = ctx.createStereoPanner();
  const panR = ctx.createStereoPanner();
  panL.pan.value = -0.35;
  panR.pan.value = 0.35;

  const dgL = ctx.createGain();
  const dgR = ctx.createGain();
  dgL.gain.value = 0.22;
  dgR.gain.value = 0.22;

  droneL.connect(dgL).connect(panL).connect(masterFilter);
  droneR.connect(dgR).connect(panR).connect(masterFilter);

  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.value = recipe.subHz;
  const subG = ctx.createGain();
  subG.gain.value = 0.16;
  sub.connect(subG).connect(masterFilter);

  // Soft dark air noise bed
  const airSrc = ctx.createBufferSource();
  airSrc.buffer = createDeterministicNoiseBuffer(ctx, totalSec, trackId.length * 7919);
  const airFilter = ctx.createBiquadFilter();
  airFilter.type = 'bandpass';
  airFilter.frequency.value = Math.min(480, recipe.filterHz * 1.15);
  airFilter.Q.value = 1.2;
  const airGain = ctx.createGain();
  airGain.gain.value = 0.08;
  airSrc.connect(airFilter).connect(airGain).connect(masterGain);

  droneL.start(0);
  droneR.start(0);
  sub.start(0);
  airSrc.start(0);

  // Sparse unresolved minor accents (zero melody, low dynamic, generous silence)
  const noteSteps = Math.floor((recipe.renderDurationSec - 0.6) / recipe.stepSec);
  for (let i = 0; i < noteSteps; i++) {
    const startAt = 0.4 + i * recipe.stepSec;
    const freq = recipe.notesHz[i % recipe.notesHz.length];
    const osc = ctx.createOscillator();
    osc.type = recipe.accentWave;
    osc.frequency.setValueAtTime(freq, startAt);

    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = trackId === 'archive' || trackId === 'ending_true' ? 1400 : 780;

    const pan = ctx.createStereoPanner();
    pan.pan.value = i % 2 === 0 ? -0.22 : 0.22;

    const g = ctx.createGain();
    const dur = Math.min(recipe.stepSec * 0.85, 2.8);
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(0.14, startAt + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(flt).connect(g).connect(pan).connect(masterGain);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.08);
  }

  const rendered = await ctx.startRendering();
  let pcm = toStereoPcm(rendered);

  if (recipe.loopable) {
    pcm = applyEqualPowerLoopCrossfade(pcm, 200);
    pcm = applyHeadFadeIn(pcm, 50);
  } else {
    pcm = applyHeadFadeIn(pcm, 40);
    pcm = applyEndingTailFadeOut(pcm, recipe.tailFadeOutSec ?? 2.0);
  }

  pcm = normalizeRestrainedPeak(pcm, 0.65);
  const wav = encodeStereoWavPcm16(pcm);
  const filename = `bgm_${trackId}_44k1_stereo_${spec?.loopable ? 'loop' : 'ending'}.wav`;
  triggerWavDownload(wav, filename);

  return {
    filename,
    durationSec: Number((pcm.left.length / pcm.sampleRate).toFixed(2)),
    bytes: wav.byteLength,
  };
}

/**
 * Renders and downloads a mastered 44.1 kHz stereo seamless loop WAV for any of the 12 Ambient Beds.
 */
export async function exportMasteredAmbientBedWav(bedId: AmbientBedCanonicalId): Promise<{
  filename: string;
  durationSec: number;
  bytes: number;
}> {
  const bed = AMBIENT_BED_SPECS.find((b) => b.id === bedId);
  // Render a crisp 16s seamless loopable stereo master (fast offline render, exact 200ms equal-power seam)
  const renderSec = 16;
  const crossfadeSec = 0.2;
  const totalSec = renderSec + crossfadeSec;
  const ctx = new OfflineAudioContext(2, Math.ceil(totalSec * MASTER_SAMPLE_RATE), MASTER_SAMPLE_RATE);

  const seed = bedId.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17);
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = createDeterministicNoiseBuffer(ctx, totalSec, seed);

  const isWater = bedId.includes('water') || bedId.includes('sewer') || bedId.includes('drain');
  const isWind = bedId.includes('wind') || bedId.includes('alley') || bedId.includes('rope');
  const isElec = bedId.includes('electrical') || bedId.includes('train') || bedId.includes('switch');

  const flt = ctx.createBiquadFilter();
  flt.type = isWater ? 'lowpass' : 'bandpass';
  flt.frequency.value = isWater ? 320 : isWind ? 480 : isElec ? 260 : 220;
  flt.Q.value = isWind ? 0.95 : 1.5;

  const gain = ctx.createGain();
  gain.gain.value = 0.36;
  noiseSrc.connect(flt).connect(gain).connect(ctx.destination);
  noiseSrc.start(0);

  // Subtle room-tone hum
  const hum = ctx.createOscillator();
  hum.type = 'sine';
  hum.frequency.value = isElec ? 60 : isWater ? 44 : 52;
  const humG = ctx.createGain();
  humG.gain.value = isElec ? 0.14 : 0.08;
  hum.connect(humG).connect(ctx.destination);
  hum.start(0);

  const rendered = await ctx.startRendering();
  let pcm = toStereoPcm(rendered);
  pcm = applyEqualPowerLoopCrossfade(pcm, 200);
  pcm = applyHeadFadeIn(pcm, 40);
  pcm = normalizeRestrainedPeak(pcm, 0.56);

  const wav = encodeStereoWavPcm16(pcm);
  const filename = `amb_${bed?.id ?? bedId}_44k1_stereo_loop.wav`;
  triggerWavDownload(wav, filename);

  return {
    filename,
    durationSec: Number((pcm.left.length / pcm.sampleRate).toFixed(2)),
    bytes: wav.byteLength,
  };
}

/**
 * Renders and downloads a dry 44.1 kHz stereo WAV for any of the 52 Short Interaction SFX.
 */
export async function exportDrySfxWav(sfxId: SoundEffect): Promise<{
  filename: string;
  durationSec: number;
  bytes: number;
}> {
  const spec = SFX_ASSET_SPECS.find((s) => s.runtimeSfxId === sfxId);
  const durSec = Math.max(0.25, Math.min(1.4, (spec?.durationMs ?? 380) / 1000));
  const ctx = new OfflineAudioContext(2, Math.ceil(durSec * MASTER_SAMPLE_RATE), MASTER_SAMPLE_RATE);

  const seed = sfxId.split('').reduce((acc, ch) => acc * 37 + ch.charCodeAt(0), 97);
  const isMetal = sfxId.includes('metal') || sfxId.includes('lock') || sfxId.includes('chain') || sfxId.includes('cut');
  const isWater = sfxId.includes('water');
  const isWood = sfxId.includes('wood') || sfxId.includes('mat') || sfxId.includes('niche');
  const isUi = sfxId.includes('keypad') || sfxId.includes('card') || sfxId.includes('archive') || sfxId.includes('victory') || sfxId.includes('relic');

  // Dry transient noise layer
  const src = ctx.createBufferSource();
  src.buffer = createDeterministicNoiseBuffer(ctx, durSec, seed);
  const flt = ctx.createBiquadFilter();
  flt.type = 'bandpass';
  flt.frequency.value = isMetal ? 1450 : isWater ? 820 : isWood ? 420 : 680;
  flt.Q.value = isMetal ? 3.2 : 1.4;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.0001, 0);
  ng.gain.linearRampToValueAtTime(isUi ? 0.14 : 0.44, 0.012);
  ng.gain.exponentialRampToValueAtTime(0.0001, durSec * 0.92);
  src.connect(flt).connect(ng).connect(ctx.destination);
  src.start(0);

  // Tonal body resonance
  const osc = ctx.createOscillator();
  osc.type = isMetal ? 'triangle' : isUi ? 'sine' : 'triangle';
  const baseHz = isUi ? 520 : isMetal ? 340 : isWater ? 640 : isWood ? 150 : 185;
  osc.frequency.setValueAtTime(baseHz, 0);
  osc.frequency.exponentialRampToValueAtTime(
    isWater ? baseHz * 1.45 : baseHz * 0.62,
    Math.min(durSec * 0.8, 0.35),
  );
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.0001, 0);
  og.gain.linearRampToValueAtTime(isUi ? 0.35 : 0.28, 0.01);
  og.gain.exponentialRampToValueAtTime(0.0001, durSec * 0.95);
  osc.connect(og).connect(ctx.destination);
  osc.start(0);
  osc.stop(durSec);

  const rendered = await ctx.startRendering();
  const pcm = normalizeRestrainedPeak(toStereoPcm(rendered), 0.68);
  const wav = encodeStereoWavPcm16(pcm);
  const idxTag = spec ? String(spec.index).padStart(2, '0') : '00';
  const filename = `sfx_${idxTag}_${sfxId}_44k1.wav`;
  triggerWavDownload(wav, filename);

  return {
    filename,
    durationSec: Number((pcm.left.length / pcm.sampleRate).toFixed(2)),
    bytes: wav.byteLength,
  };
}
