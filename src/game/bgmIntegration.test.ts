import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BGM_KEY_TO_MUSIC_TRACK,
  BGM_THEME_LIST,
  BGM_TRACKS,
  BgmTrackKey,
  CHAPTER_BGM_TRACKS,
  MUSIC_TRACK_LIST,
  MUSIC_TRACK_TO_BGM_KEY,
  createEqualPowerFadeCurve,
  resolveBgmAssetUrl,
} from '../engine/audio';

const BGM_DIR = path.resolve(process.cwd(), 'public/assets/audio/bgm');
const MANIFEST_PATH = path.join(BGM_DIR, 'manifest.json');

interface ManifestTrackEntry {
  key: string;
  outputFile: string;
  loop: boolean;
  loopStart?: number;
  loopEnd?: number;
  fadeInSec: number;
  fadeOutSec: number;
  outputDuration: number;
  integratedLoudnessLUFS: number;
  truePeakDBTP: number;
  seamVerified?: boolean;
  seamMetrics?: {
    headVsTailRmsDeltaDB: number;
    spliceClickCheck: { passed: boolean };
  };
}

test('BGM_TRACKS covers all 10 tracks and matches public/assets/audio/bgm/manifest.json', () => {
  assert.ok(fs.existsSync(MANIFEST_PATH), 'public/assets/audio/bgm/manifest.json must exist');
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as {
    tracks: ManifestTrackEntry[];
  };
  assert.equal(manifest.tracks.length, 10, 'manifest must contain exactly 10 tracks');

  const expectedKeys: BgmTrackKey[] = [
    'TITLE',
    'L1',
    'L2',
    'L3',
    'L4',
    'L5',
    'L6',
    'HIDDEN',
    'ENDING_NORMAL',
    'ENDING_TRUE',
  ];
  assert.deepEqual(Object.keys(BGM_TRACKS), expectedKeys);
  assert.equal(CHAPTER_BGM_TRACKS.length, BGM_THEME_LIST.length);

  const byManifestKey = new Map(manifest.tracks.map((t) => [t.key, t]));

  for (const key of expectedKeys) {
    const cfg = BGM_TRACKS[key];
    const entry = byManifestKey.get(cfg.manifestKey);
    assert.ok(entry, `Manifest entry ${cfg.manifestKey} must exist for ${key}`);
    assert.equal(cfg.file, entry.outputFile, `Filename must match for ${key}`);
    assert.equal(cfg.loop, entry.loop, `Loop flag must match for ${key}`);

    const filePath = path.join(BGM_DIR, cfg.file);
    assert.ok(fs.existsSync(filePath), `Audio file ${cfg.file} must exist in public/assets/audio/bgm/`);
    assert.ok(fs.statSync(filePath).size > 100_000, `Audio file ${cfg.file} must be non-empty`);
    assert.ok(
      entry.truePeakDBTP <= -1.5,
      `${cfg.file} true peak ${entry.truePeakDBTP} must be <= -1.5 dBTP`,
    );

    if (cfg.loop) {
      assert.equal(cfg.loopStart, entry.loopStart, `loopStart must match manifest for ${key}`);
      assert.equal(cfg.loopEnd, entry.loopEnd, `loopEnd must match manifest for ${key}`);
      assert.ok((cfg.loopEnd ?? 0) > 10, `loopEnd must be positive for ${key}`);
      assert.equal(entry.seamVerified, true, `Loop track ${key} must be seamVerified`);
      assert.ok(
        entry.fadeInSec >= 0.008 && entry.fadeInSec <= 0.015,
        `${key} head ramp must be 8-15 ms (got ${entry.fadeInSec}s)`,
      );
      assert.equal(
        entry.fadeOutSec,
        0,
        `${key} manifest fadeOutSec must be 0 for loop tracks (got ${entry.fadeOutSec}s)`,
      );
      assert.ok(
        Math.abs(entry.seamMetrics?.headVsTailRmsDeltaDB ?? 99) <= 1.0,
        `${key} head-vs-tail RMS delta must be within 1.0 dB`,
      );
      assert.equal(
        entry.seamMetrics?.spliceClickCheck.passed,
        true,
        `${key} splice click check must pass`,
      );
    } else {
      assert.equal(cfg.loopStart, undefined, `One-shot ending ${key} must not set loopStart`);
      assert.equal(cfg.loopEnd, undefined, `One-shot ending ${key} must not set loopEnd`);
    }
  }

  assert.equal(BGM_TRACKS.TITLE.defaultGain, 0.6, 'Title track must default to 0.6 per-track gain');
  assert.ok(
    (BGM_TRACKS.ENDING_TRUE.duckAmbienceFactor ?? 1) < 0.5,
    'ENDING_TRUE must duck ambience bus',
  );
});

test('MUSIC_TRACK_LIST <-> BgmTrackKey bidirectional mapping is complete', () => {
  for (const trackId of MUSIC_TRACK_LIST) {
    const key = MUSIC_TRACK_TO_BGM_KEY[trackId];
    assert.ok(key, `Missing BgmTrackKey for ${trackId}`);
    assert.equal(BGM_KEY_TO_MUSIC_TRACK[key], trackId);
  }
});

test('resolveBgmAssetUrl derives relative paths cleanly from BASE_URL', () => {
  assert.equal(
    resolveBgmAssetUrl('bgm_title.ogg', './'),
    './assets/audio/bgm/bgm_title.ogg',
  );
  assert.equal(
    resolveBgmAssetUrl('/bgm_l1_prison.ogg', './'),
    './assets/audio/bgm/bgm_l1_prison.ogg',
  );
  assert.equal(
    resolveBgmAssetUrl('ending_true.ogg', '/escape-room'),
    '/escape-room/assets/audio/bgm/ending_true.ogg',
  );
  assert.equal(
    resolveBgmAssetUrl('bgm_l2_sewer.ogg', '/'),
    '/assets/audio/bgm/bgm_l2_sewer.ogg',
  );
});

test('createEqualPowerFadeCurve preserves constant power during crossfades', () => {
  const fadeIn = createEqualPowerFadeCurve('in', 65, 1.0);
  const fadeOut = createEqualPowerFadeCurve('out', 65, 1.0);
  assert.equal(fadeIn.length, 65);
  assert.equal(fadeOut.length, 65);

  for (let i = 0; i < 65; i++) {
    const power = fadeIn[i] * fadeIn[i] + fadeOut[i] * fadeOut[i];
    assert.ok(
      Math.abs(power - 1.0) < 0.002,
      `Equal-power sum at step ${i} should be ~1.0 (got ${power})`,
    );
  }
});
