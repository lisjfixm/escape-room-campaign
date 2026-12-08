import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCornerBracketVertices,
  computeFpsCameraMotion,
  computeHoverReticlePulse,
} from './fpsFeel';

test('computeFpsCameraMotion smoothly scales walk bob, lateral sway, and strafe banking', () => {
  const still = computeFpsCameraMotion({
    walkDistance: 4.0,
    elapsedSec: 0,
    moveBlend: 0,
    strafeBlend: 0,
    isHiding: false,
    reducedMotion: false,
  });
  assert.equal(still.bobY, 0);
  assert.equal(still.swayLateral, 0);
  assert.equal(still.rollZ, 0);

  const walking = computeFpsCameraMotion({
    walkDistance: Math.PI / (2 * 5.2),
    elapsedSec: 0,
    moveBlend: 1,
    strafeBlend: 1,
    isHiding: false,
    reducedMotion: false,
  });
  assert.ok(walking.bobY > 0.02);
  assert.ok(walking.rollZ < -0.01);

  const reduced = computeFpsCameraMotion({
    walkDistance: Math.PI / (2 * 5.2),
    elapsedSec: 0,
    moveBlend: 1,
    strafeBlend: 1,
    isHiding: false,
    reducedMotion: true,
  });
  assert.ok(Math.abs(reduced.bobY) < Math.abs(walking.bobY) * 0.3);
  assert.ok(Math.abs(reduced.rollZ) < Math.abs(walking.rollZ) * 0.3);

  const hiding = computeFpsCameraMotion({
    walkDistance: 10,
    elapsedSec: 5,
    moveBlend: 1,
    strafeBlend: 1,
    isHiding: true,
    reducedMotion: false,
  });
  assert.equal(hiding.bobY, -0.25);
  assert.equal(hiding.rollZ, 0);
});

test('computeHoverReticlePulse and buildCornerBracketVertices produce clean bounded outputs', () => {
  const pulse = computeHoverReticlePulse(1.2, false);
  assert.ok(pulse.opacity >= 0.44 && pulse.opacity <= 0.68);
  assert.ok(pulse.scaleBoost >= 1.015 && pulse.scaleBoost <= 1.04);
  assert.ok(pulse.lightIntensity > 0.2);

  const staticPulse = computeHoverReticlePulse(1.2, true);
  assert.equal(staticPulse.opacity, 0.56);

  const verts = buildCornerBracketVertices(0.22);
  assert.equal(verts.length, 24 * 2 * 3);
  for (let i = 0; i < verts.length; i++) {
    assert.ok(Number.isFinite(verts[i]));
    assert.ok(verts[i] >= -0.501 && verts[i] <= 0.501);
  }
});
