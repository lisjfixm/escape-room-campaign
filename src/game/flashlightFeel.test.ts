import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFlashlightFrame } from './flashlightFeel';

test('computeFlashlightFrame smoothly ramps warm-up power and decays to zero when off', () => {
  let power = 0;
  let lx = 0;
  let ly = 0;
  for (let i = 0; i < 30; i++) {
    const res = computeFlashlightFrame({
      active: true,
      currentPower: power,
      currentLagX: lx,
      currentLagY: ly,
      yawDelta: 0,
      pitchDelta: 0,
      dt: 0.016,
      elapsedSec: i * 0.016,
      walkDistance: 0,
      moveBlend: 0,
      reducedMotion: false,
    });
    power = res.nextPower;
    lx = res.nextLagX;
    ly = res.nextLagY;
  }
  assert.ok(power > 0.98, `expected warm-up power near 1, got ${power}`);

  const offRes = computeFlashlightFrame({
    active: false,
    currentPower: 0,
    currentLagX: 0,
    currentLagY: 0,
    yawDelta: 0,
    pitchDelta: 0,
    dt: 0.016,
    elapsedSec: 1.0,
    walkDistance: 0,
    moveBlend: 0,
    reducedMotion: false,
  });
  assert.equal(offRes.intensity, 0);
  assert.equal(offRes.bounceIntensity, 0);
});

test('computeFlashlightFrame applies bounded rotational inertia and dampens under reduced motion', () => {
  const normal = computeFlashlightFrame({
    active: true,
    currentPower: 1,
    currentLagX: 0,
    currentLagY: 0,
    yawDelta: 0.12,
    pitchDelta: -0.08,
    dt: 0.016,
    elapsedSec: 2.0,
    walkDistance: 1.5,
    moveBlend: 1,
    reducedMotion: false,
  });
  assert.ok(Math.abs(normal.nextLagX) > 0.01 && Math.abs(normal.nextLagX) <= 0.24);
  assert.ok(Math.abs(normal.nextLagY) > 0.005 && Math.abs(normal.nextLagY) <= 0.16);
  assert.ok(normal.originX > 0.1 && normal.originY < -0.05);

  const reduced = computeFlashlightFrame({
    active: true,
    currentPower: 1,
    currentLagX: 0,
    currentLagY: 0,
    yawDelta: 0.12,
    pitchDelta: -0.08,
    dt: 0.016,
    elapsedSec: 2.0,
    walkDistance: 1.5,
    moveBlend: 1,
    reducedMotion: true,
  });
  assert.ok(Math.abs(reduced.nextLagX) < Math.abs(normal.nextLagX) * 0.25);
  assert.ok(Math.abs(reduced.intensity - 10.2) < 0.001);
});
