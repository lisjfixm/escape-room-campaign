/**
 * Pure 44.1 kHz Stereo Audio Mastering & RIFF/WAVE PCM16 Encoder.
 * Implements the horror escape-room campaign loop-cutting brief:
 * - Sample rate: 44,100 Hz stereo
 * - Loopable tracks & ambient beds: equal-power A-B seam crossfade (150-250ms) + head fade-in (30-80ms)
 * - Non-looping ending tracks: natural tail fade-out (1.5-2.5s), zero abrupt cutoff
 * - Restrained dynamic range normalization (peak ceiling <= -3 dBFS / ~0.707)
 */

export const MASTER_SAMPLE_RATE = 44100;

export interface StereoPcmBuffer {
  sampleRate: number;
  left: Float32Array;
  right: Float32Array;
}

/**
 * Applies equal-power A-B seam crossfade by folding the extra tail overlap (`crossfadeSamples`)
 * smoothly onto the head of the loop so that the end-to-start boundary is click-free and
 * preserves constant perceived energy (cos^2 + sin^2 = 1).
 *
 * Input length must be `targetLength + crossfadeSamples`.
 * Output length is `targetLength`.
 */
export function applyEqualPowerLoopCrossfade(
  input: StereoPcmBuffer,
  crossfadeMs: number,
): StereoPcmBuffer {
  const sr = input.sampleRate || MASTER_SAMPLE_RATE;
  const clampedMs = Math.max(150, Math.min(250, crossfadeMs));
  const fadeSamples = Math.min(
    Math.floor((clampedMs / 1000) * sr),
    Math.floor(input.left.length / 4),
  );
  if (fadeSamples <= 0) {
    return {
      sampleRate: sr,
      left: new Float32Array(input.left),
      right: new Float32Array(input.right),
    };
  }

  const outLen = input.left.length - fadeSamples;
  const left = new Float32Array(outLen);
  const right = new Float32Array(outLen);

  // Copy core body
  left.set(input.left.subarray(0, outLen));
  right.set(input.right.subarray(0, outLen));

  // Blend extra tail onto head with equal-power sin/cos gains
  for (let i = 0; i < fadeSamples; i++) {
    const t = i / fadeSamples; // 0 -> 1
    const headGain = Math.sin(t * (Math.PI / 2)); // 0 -> 1
    const tailGain = Math.cos(t * (Math.PI / 2)); // 1 -> 0
    left[i] = input.left[i] * headGain + input.left[outLen + i] * tailGain;
    right[i] = input.right[i] * headGain + input.right[outLen + i] * tailGain;
  }

  return { sampleRate: sr, left, right };
}

/**
 * Applies a smooth cosine head fade-in (30-80ms) to eliminate start transients.
 */
export function applyHeadFadeIn(buffer: StereoPcmBuffer, fadeInMs: number): StereoPcmBuffer {
  const sr = buffer.sampleRate || MASTER_SAMPLE_RATE;
  const clampedMs = Math.max(30, Math.min(80, fadeInMs));
  const fadeSamples = Math.min(Math.floor((clampedMs / 1000) * sr), buffer.left.length);
  const left = new Float32Array(buffer.left);
  const right = new Float32Array(buffer.right);

  for (let i = 0; i < fadeSamples; i++) {
    const t = i / Math.max(1, fadeSamples - 1);
    const gain = 0.5 - 0.5 * Math.cos(t * Math.PI);
    left[i] *= gain;
    right[i] *= gain;
  }

  return { sampleRate: sr, left, right };
}

/**
 * Applies a natural tail fade-out (1.5-2.5s) for non-looping ending tracks (`ending_normal`, `ending_true`).
 */
export function applyEndingTailFadeOut(
  buffer: StereoPcmBuffer,
  fadeOutSec: number,
): StereoPcmBuffer {
  const sr = buffer.sampleRate || MASTER_SAMPLE_RATE;
  const clampedSec = Math.max(1.5, Math.min(2.5, fadeOutSec));
  const fadeSamples = Math.min(Math.floor(clampedSec * sr), buffer.left.length);
  const left = new Float32Array(buffer.left);
  const right = new Float32Array(buffer.right);
  const startIdx = left.length - fadeSamples;

  for (let i = 0; i < fadeSamples; i++) {
    const t = i / Math.max(1, fadeSamples - 1); // 0 -> 1
    // Raised cosine squared curve gives an organic, unhurried room-tail decay
    const c = Math.cos(t * (Math.PI / 2));
    const gain = c * c;
    left[startIdx + i] *= gain;
    right[startIdx + i] *= gain;
  }

  return { sampleRate: sr, left, right };
}

/**
 * Normalizes audio gently so peaks remain within a restrained horror dynamic ceiling (default 0.68 ~ -3.3 dBFS).
 */
export function normalizeRestrainedPeak(
  buffer: StereoPcmBuffer,
  ceilingLinear = 0.68,
): StereoPcmBuffer {
  let maxAbs = 0;
  for (let i = 0; i < buffer.left.length; i++) {
    const al = Math.abs(buffer.left[i]);
    const ar = Math.abs(buffer.right[i]);
    if (al > maxAbs) maxAbs = al;
    if (ar > maxAbs) maxAbs = ar;
  }
  const left = new Float32Array(buffer.left);
  const right = new Float32Array(buffer.right);
  if (maxAbs < 1e-6) {
    return { sampleRate: buffer.sampleRate, left, right };
  }
  // Never boost quiet beds excessively; cap gain factor at 3.0x
  const scale = Math.min(3.0, ceilingLinear / maxAbs);
  for (let i = 0; i < left.length; i++) {
    left[i] = Math.max(-1, Math.min(1, left[i] * scale));
    right[i] = Math.max(-1, Math.min(1, right[i] * scale));
  }
  return { sampleRate: buffer.sampleRate, left, right };
}

/**
 * Encodes a stereo Float32 PCM buffer into a standard 44.1 kHz 16-bit signed PCM RIFF/WAVE binary ArrayBuffer.
 */
export function encodeStereoWavPcm16(buffer: StereoPcmBuffer): ArrayBuffer {
  const numChannels = 2;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const numFrames = Math.min(buffer.left.length, buffer.right.length);
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = buffer.sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const totalSize = 44 + dataSize;

  const arrayBuffer = new ArrayBuffer(totalSize);
  const view = new DataView(arrayBuffer);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  // RIFF chunk descriptor
  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');

  // fmt subchunk
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data subchunk
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, buffer.left[i]));
    const r = Math.max(-1, Math.min(1, buffer.right[i]));
    view.setInt16(offset, l < 0 ? Math.round(l * 0x8000) : Math.round(l * 0x7fff), true);
    view.setInt16(offset + 2, r < 0 ? Math.round(r * 0x8000) : Math.round(r * 0x7fff), true);
    offset += 4;
  }

  return arrayBuffer;
}
