import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveGraphicsProfile } from './graphicsProfile';

test('graphicsProfile: desktop GPU in auto mode enables bloom, shadows, dust, and capped 2x DPR', () => {
  const profile = resolveGraphicsProfile({
    qualityTier: 'auto',
    isSoftwareGl: false,
    isCoarsePointer: false,
    devicePixelRatio: 3,
  });
  assert.equal(profile.isLowPower, false);
  assert.equal(profile.pixelRatio, 2);
  assert.equal(profile.enableBloom, true);
  assert.equal(profile.enableShadows, true);
  assert.equal(profile.enableDust, true);
  assert.equal(profile.raycastIntervalMs, 110);
});

test('graphicsProfile: coarse-pointer mobile device in auto mode enters low-power profile immediately', () => {
  const profile = resolveGraphicsProfile({
    qualityTier: 'auto',
    isSoftwareGl: false,
    isCoarsePointer: true,
    devicePixelRatio: 3,
  });
  assert.equal(profile.isLowPower, true);
  assert.equal(profile.pixelRatio, 1.15);
  assert.equal(profile.enableBloom, false);
  assert.equal(profile.enableShadows, false);
  assert.equal(profile.enableDust, false);
  assert.equal(profile.raycastIntervalMs, 150);
});

test('graphicsProfile: explicit high tier overrides coarse-pointer auto throttling on capable tablets', () => {
  const profile = resolveGraphicsProfile({
    qualityTier: 'high',
    isSoftwareGl: false,
    isCoarsePointer: true,
    devicePixelRatio: 1.5,
  });
  assert.equal(profile.isLowPower, false);
  assert.equal(profile.pixelRatio, 1.5);
  assert.equal(profile.enableBloom, true);
  assert.equal(profile.enableShadows, true);
});

test('graphicsProfile: software WebGL forces safe 1x DPR and disables bloom/shadows even on high tier', () => {
  const profile = resolveGraphicsProfile({
    qualityTier: 'high',
    isSoftwareGl: true,
    isCoarsePointer: false,
    devicePixelRatio: 2,
  });
  assert.equal(profile.isLowPower, true);
  assert.equal(profile.pixelRatio, 1);
  assert.equal(profile.enableBloom, false);
  assert.equal(profile.enableShadows, false);
  assert.equal(profile.raycastIntervalMs, 150);
});
