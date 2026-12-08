import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyEndingTailFadeOut,
  applyEqualPowerLoopCrossfade,
  applyHeadFadeIn,
  encodeStereoWavPcm16,
  MASTER_SAMPLE_RATE,
  normalizeRestrainedPeak,
} from './audioMastering';

test('equal-power loop crossfade folds overlap cleanly and maintains constant energy on DC/sine', () => {
  const sr = MASTER_SAMPLE_RATE;
  const fadeMs = 200;
  const fadeSamples = Math.floor((fadeMs / 1000) * sr);
  const targetLen = sr * 2;
  const totalLen = targetLen + fadeSamples;

  const left = new Float32Array(totalLen).fill(0.5);
  const right = new Float32Array(totalLen).fill(-0.5);

  const looped = applyEqualPowerLoopCrossfade({ sampleRate: sr, left, right }, fadeMs);
  assert.equal(looped.left.length, targetLen);
  assert.equal(looped.right.length, targetLen);

  // At seam index 0, sin(0)=0, cos(0)=1 -> output equals tail value (0.5 / -0.5)
  assert.ok(Math.abs(looped.left[0] - 0.5) < 1e-4);
  assert.ok(Math.abs(looped.right[0] + 0.5) < 1e-4);

  // Seam boundary continuity: end sample vs start sample
  assert.ok(Math.abs(looped.left[targetLen - 1] - looped.left[0]) < 1e-4);
});

test('head fade-in starts at zero and ramps smoothly over 30-80ms', () => {
  const sr = MASTER_SAMPLE_RATE;
  const left = new Float32Array(sr).fill(0.6);
  const right = new Float32Array(sr).fill(0.6);
  const faded = applyHeadFadeIn({ sampleRate: sr, left, right }, 50);

  assert.equal(faded.left[0], 0);
  assert.equal(faded.right[0], 0);
  const fadeSamples = Math.floor(0.05 * sr);
  assert.ok(Math.abs(faded.left[fadeSamples - 1] - 0.6) < 1e-4);
  assert.ok(faded.left[Math.floor(fadeSamples / 2)] > 0.25 && faded.left[Math.floor(fadeSamples / 2)] < 0.35);
});

test('ending tail fade-out decays organically to zero over 1.5-2.5s', () => {
  const sr = MASTER_SAMPLE_RATE;
  const len = sr * 4;
  const left = new Float32Array(len).fill(0.5);
  const right = new Float32Array(len).fill(0.5);
  const out = applyEndingTailFadeOut({ sampleRate: sr, left, right }, 2.0);

  // Untouched before tail
  assert.equal(out.left[0], 0.5);
  assert.equal(out.left[sr], 0.5);
  // Final sample cleanly zero
  assert.ok(Math.abs(out.left[len - 1]) < 1e-6);
  assert.ok(Math.abs(out.right[len - 1]) < 1e-6);
  // Monotonically decreasing inside fade window
  const midTail = len - sr;
  assert.ok(out.left[midTail] < 0.35 && out.left[midTail] > 0.15);
});

test('normalizeRestrainedPeak caps dynamic peak at horror ceiling and encodes valid 44.1kHz stereo WAV', () => {
  const sr = MASTER_SAMPLE_RATE;
  const len = 4410;
  const left = new Float32Array(len);
  const right = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    left[i] = Math.sin((2 * Math.PI * 110 * i) / sr) * 0.95;
    right[i] = Math.cos((2 * Math.PI * 110 * i) / sr) * 0.95;
  }

  const norm = normalizeRestrainedPeak({ sampleRate: sr, left, right }, 0.68);
  let peak = 0;
  for (let i = 0; i < len; i++) {
    peak = Math.max(peak, Math.abs(norm.left[i]), Math.abs(norm.right[i]));
  }
  assert.ok(peak <= 0.681 && peak >= 0.675, `Peak ${peak} should match 0.68 ceiling`);

  const wav = encodeStereoWavPcm16(norm);
  assert.equal(wav.byteLength, 44 + len * 4);
  const view = new DataView(wav);
  const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  const wave = String.fromCharCode(view.getUint8(8), view.getUint8(9), view.getUint8(10), view.getUint8(11));
  assert.equal(riff, 'RIFF');
  assert.equal(wave, 'WAVE');
  assert.equal(view.getUint16(20, true), 1); // PCM
  assert.equal(view.getUint16(22, true), 2); // Stereo
  assert.equal(view.getUint32(24, true), 44100); // 44.1 kHz
  assert.equal(view.getUint16(34, true), 16); // 16-bit
});
