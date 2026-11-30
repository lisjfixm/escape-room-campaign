import test from 'node:test';
import assert from 'node:assert/strict';
import { computeRolledMatPoint, easeInOutCubic } from './rollingMatMath';

test('rolling mat stays completely flat and grounded at progress = 0', () => {
  const width = 0.82;
  const length = 1.72;
  const thick = 0.022;

  const head = computeRolledMatPoint(0, 0, -0.5, width, length, thick, 0);
  const foot = computeRolledMatPoint(0, 1, 0.5, width, length, thick, 0);

  assert.ok(Math.abs(head.z + length / 2) < 1e-6);
  assert.ok(Math.abs(head.y) < 1e-6);
  assert.ok(Math.abs(foot.z - length / 2) < 1e-6);
  assert.ok(Math.abs(foot.y - thick) < 1e-6);
  assert.equal(foot.ny, 1);
});

test('rolling mat curls upward smoothly with zero NaN and forms compact roll at headboard at progress = 1', () => {
  const width = 0.82;
  const length = 1.72;
  const thick = 0.022;

  let maxYMid = 0;
  for (let i = 0; i <= 40; i++) {
    const v = i / 40;
    const pt = computeRolledMatPoint(0, v, 0, width, length, thick, 0.5);
    assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y) && Number.isFinite(pt.z));
    assert.ok(pt.y >= 0, 'rolled mat must never clip below bed surface y = 0');
    if (pt.y > maxYMid) maxYMid = pt.y;
  }
  assert.ok(maxYMid > 0.08, 'mid-roll cylinder should rise visibly above bed');

  // At progress = 1, the entire foot end has moved near the headboard (z < -0.45)
  let maxZRolled = -Infinity;
  for (let i = 0; i <= 40; i++) {
    const pt = computeRolledMatPoint(0, i / 40, 0.5, width, length, thick, 1);
    assert.ok(Number.isFinite(pt.y) && pt.y >= 0);
    if (pt.z > maxZRolled) maxZRolled = pt.z;
  }
  assert.ok(maxZRolled < -0.45, `fully rolled mat should pack near headboard, got maxZ=${maxZRolled}`);
});

test('easeInOutCubic satisfies exact bounds and smooth symmetry', () => {
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.ok(easeInOutCubic(0.2) < 0.1);
  assert.ok(easeInOutCubic(0.8) > 0.9);
});
