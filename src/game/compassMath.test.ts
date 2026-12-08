import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bearingToCardinal,
  computeCompassTicks,
  shortestAngleDeltaDeg,
  yawToBearingDeg,
} from './compassMath';

test('yawToBearingDeg maps world -Z/+X/+Z/-X axes accurately to N/E/S/W', () => {
  assert.equal(Math.round(yawToBearingDeg(0)), 0);
  assert.equal(Math.round(yawToBearingDeg(-Math.PI / 2)), 90);
  assert.equal(Math.round(yawToBearingDeg(Math.PI)), 180);
  assert.equal(Math.round(yawToBearingDeg(Math.PI / 2)), 270);

  assert.equal(bearingToCardinal(0), 'N');
  assert.equal(bearingToCardinal(44), 'NE');
  assert.equal(bearingToCardinal(90), 'E');
  assert.equal(bearingToCardinal(180), 'S');
  assert.equal(bearingToCardinal(270), 'W');
  assert.equal(bearingToCardinal(355), 'N');
});

test('shortestAngleDeltaDeg and computeCompassTicks wrap smoothly across 0/360 north boundary', () => {
  assert.equal(shortestAngleDeltaDeg(355, 5), 10);
  assert.equal(shortestAngleDeltaDeg(5, 355), -10);

  const ticks = computeCompassTicks(2, 60);
  assert.ok(ticks.length >= 7);
  const north = ticks.find((t) => t.cardinal === 'N');
  assert.ok(north && Math.abs(north.offsetDeg - -2) < 0.001);
  // Ticks must be strictly ascending left-to-right
  for (let i = 1; i < ticks.length; i++) {
    assert.ok(ticks[i].offsetDeg > ticks[i - 1].offsetDeg);
  }
});
