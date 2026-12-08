import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeArchiveFloorSpokes,
  computeOverheadRibPlan,
  selectClearWallForFeature,
} from './chapterArchitectureLayout';
import { WallSide } from './campaignData';

test('computeOverheadRibPlan keeps ribs inside depth bounds with >= 2.25m headroom', () => {
  const plan = computeOverheadRibPlan(6.5, 9.0, 3.2, 2.35);
  assert.ok(plan.zPositions.length >= 3 && plan.zPositions.length <= 6);
  assert.ok(plan.clearanceY >= 2.25);
  for (const z of plan.zPositions) {
    assert.ok(z > -4.5 && z < 4.5);
  }
});

test('selectClearWallForFeature skips portal walls and returns oriented placement', () => {
  const used = new Set<WallSide>(['north', 'south']);
  const place = selectClearWallForFeature(6.0, 7.0, used, ['north', 'west', 'east', 'south'], 1.4);
  assert.ok(place !== null);
  assert.equal(place.side, 'west');
  assert.ok(place.x < -2.5);
  assert.equal(place.rotY, Math.PI / 2);

  const allUsed = new Set<WallSide>(['north', 'south', 'east', 'west']);
  assert.equal(selectClearWallForFeature(6.0, 7.0, allUsed), null);
});

test('computeArchiveFloorSpokes generates 6 symmetric radial spokes between dais and pedestals', () => {
  const spokes = computeArchiveFloorSpokes(-0.35, 1.24, 2.18);
  assert.equal(spokes.length, 6);
  for (const s of spokes) {
    assert.ok(Math.abs(s.length - 0.94) < 0.001);
    const dist = Math.hypot(s.midX, s.midZ - -0.35);
    assert.ok(Math.abs(dist - 1.71) < 0.01);
  }
});
