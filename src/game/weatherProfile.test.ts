import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLighthouseSweepYaw,
  resolveAtmosphereProfile,
  resolveMotionScale,
  RoomTheme,
} from './weatherProfile';
import { CAMPAIGN_ROOMS } from './campaignData';

test('resolveAtmosphereProfile provides distinct rain/mist settings for outdoor rooms and dry settings indoors', () => {
  const themes: RoomTheme[] = ['prison', 'sewer', 'town', 'precinct', 'train', 'dock', 'archive'];

  for (const theme of themes) {
    const indoor = resolveAtmosphereProfile(theme, false);
    assert.equal(indoor.rainStreaks, false, `indoor ${theme} must never have rain streaks`);
    assert.ok(indoor.maxY > indoor.minY);
    assert.ok(indoor.opacity > 0 && indoor.opacity <= 1);
  }

  const townOutdoor = resolveAtmosphereProfile('town', true);
  assert.equal(townOutdoor.rainStreaks, true);
  assert.equal(townOutdoor.exteriorMist, true);
  assert.ok(townOutdoor.rainSpeed > 4);
  assert.ok(townOutdoor.maxY >= 5.0);

  const dockOutdoor = resolveAtmosphereProfile('dock', true);
  assert.equal(dockOutdoor.rainStreaks, true);
  assert.equal(dockOutdoor.lighthouseSweep, true);
  assert.equal(dockOutdoor.exteriorMist, true);

  const archive = resolveAtmosphereProfile('archive', false);
  assert.ok(archive.baseVy > 0, 'Hidden Archive golden dust motes should float gently upward');
  assert.equal(archive.rainStreaks, false);
});

test('every campaign room resolves a valid finite atmosphere profile', () => {
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    const p = resolveAtmosphereProfile(room.theme, Boolean(room.isOutdoor));
    assert.ok(Number.isFinite(p.size) && p.size > 0);
    assert.ok(Number.isFinite(p.opacity) && p.opacity > 0);
    assert.ok(Number.isFinite(p.maxY) && p.maxY > p.minY);
  }
});

test('computeLighthouseSweepYaw and resolveMotionScale behave smoothly and respect reduced motion', () => {
  const normal = computeLighthouseSweepYaw(5, false);
  const reduced = computeLighthouseSweepYaw(5, true);
  assert.ok(normal > reduced);
  assert.ok(normal >= 0 && normal < Math.PI * 2);
  assert.equal(resolveMotionScale(false), 1.0);
  assert.ok(resolveMotionScale(true) < 0.5 && resolveMotionScale(true) > 0);
});
