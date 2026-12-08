import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_ROOMS } from './campaignData';
import {
  computeDistantSilhouettes,
  computeExteriorLandmarks,
  computeOutdoorPerimeterPlan,
  getOutdoorRoomsInLevel,
  REAL_WORLD_SCALE_TARGETS,
} from './outdoorLayout';

test('L3 Abandoned Ghost Town has genuine open-air outdoor areas across street, alley, town square, and station', () => {
  const l3Outdoor = getOutdoorRoomsInLevel('L3').map((r) => r.id).sort();
  assert.deepEqual(l3Outdoor, [
    'room_20_street',
    'room_22_alley',
    'room_25_townhall',
    'room_28_station',
  ]);
});

test('room_20_street uses open iron fence toward outdoor square/alley and building facades toward indoor shop/sewer', () => {
  const plan = computeOutdoorPerimeterPlan(CAMPAIGN_ROOMS.room_20_street);
  assert.equal(plan.north.kind, 'open_iron_fence');
  assert.equal(plan.north.connectsOutdoor, true);
  assert.equal(plan.east.kind, 'open_iron_fence');
  assert.equal(plan.east.connectsOutdoor, true);
  assert.equal(plan.west.kind, 'building_facade');
  assert.equal(plan.west.connectsOutdoor, false);
  assert.equal(plan.south.kind, 'building_facade');
  assert.equal(plan.south.connectsOutdoor, false);
});

test('room_25_townhall opens cleanly to outdoor street (south) and station (north) with open east skyline', () => {
  const plan = computeOutdoorPerimeterPlan(CAMPAIGN_ROOMS.room_25_townhall);
  assert.equal(plan.south.kind, 'open_iron_fence');
  assert.equal(plan.north.kind, 'open_iron_fence');
  assert.equal(plan.east.kind, 'open_iron_fence');
  assert.equal(plan.east.hasDoorway, false);
  assert.equal(plan.west.kind, 'building_facade');
});

test('distant silhouettes stay safely outside playable bounds and beyond any connected outdoor neighbor room', () => {
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    if (!room.isOutdoor) continue;
    const [W, D] = room.dimensions;
    const plan = computeOutdoorPerimeterPlan(room);
    const silhouettes = computeDistantSilhouettes(room, plan);

    for (const s of silhouettes) {
      if (s.side === 'north') {
        assert.ok(s.z < -D / 2 - 5, `${room.id} north silhouette too close: z=${s.z}`);
      } else if (s.side === 'south') {
        assert.ok(s.z > D / 2 + 5, `${room.id} south silhouette too close: z=${s.z}`);
      } else if (s.side === 'east') {
        assert.ok(s.x > W / 2 + 5, `${room.id} east silhouette too close: x=${s.x}`);
      } else {
        assert.ok(s.x < -W / 2 - 5, `${room.id} west silhouette too close: x=${s.x}`);
      }
    }
  }
});

test('exterior landmarks stay strictly outside playable room bounds across all outdoor rooms', () => {
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    if (!room.isOutdoor) continue;
    const [W, D] = room.dimensions;
    const plan = computeOutdoorPerimeterPlan(room);
    const landmarks = computeExteriorLandmarks(room, plan);
    assert.ok(landmarks.length >= 1, `${room.id} should generate at least one exterior landmark`);

    for (const lm of landmarks) {
      const outsideX = Math.abs(lm.x) > W / 2 + 2.5;
      const outsideZ = Math.abs(lm.z) > D / 2 + 2.5;
      assert.ok(
        outsideX || outsideZ,
        `${room.id} landmark ${lm.kind} intrudes near playable bounds (${lm.x}, ${lm.z})`,
      );
    }
  }
});

test('real-world scale standards enforce human-accurate architectural and prop dimensions', () => {
  assert.ok(REAL_WORLD_SCALE_TARGETS.twoStoryFacadeHeightM >= 5.2);
  assert.ok(REAL_WORLD_SCALE_TARGETS.secondStoryWindowY >= 3.7);
  assert.ok(REAL_WORLD_SCALE_TARGETS.watchtowerCabinHeightM >= 2.0);
  assert.equal(REAL_WORLD_SCALE_TARGETS.basketballRimHeightM, 3.05);
  assert.ok(REAL_WORLD_SCALE_TARGETS.streetlampLanternHeightM >= 4.4);
  assert.ok(REAL_WORLD_SCALE_TARGETS.utilityPoleHeightM >= 7.0);
  assert.ok(REAL_WORLD_SCALE_TARGETS.shippingContainerWidthM >= 2.1);
  assert.ok(REAL_WORLD_SCALE_TARGETS.shippingContainerHeightM >= 2.5);
  assert.ok(REAL_WORLD_SCALE_TARGETS.deskCrtWidthM <= 0.42);
  assert.ok(REAL_WORLD_SCALE_TARGETS.paperSheetThicknessM <= 0.005);
  assert.ok(REAL_WORLD_SCALE_TARGETS.trafficConeHeightM >= 0.65);
});
