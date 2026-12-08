import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DoorOpeningSpec,
  cardinalOutwardNormal,
  computeNeighborPlacement,
  detectCrossedOpening,
  resolveConnectedMovement,
  rotateXZ,
  worldToNeighborLocal,
} from './roomConnection';
import { createInitialState } from './gameState';
import { CAMPAIGN_ROOMS } from './campaignData';

function approx(actual: number, expected: number, eps = 1e-5) {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `Expected ${actual} to be within ${eps} of ${expected}`,
  );
}

test('computeNeighborPlacement aligns North-to-South cell & corridor flush with zero gap', () => {
  const cellNorth: DoorOpeningSpec = {
    portalId: 'door_cell_exit',
    targetRoom: 'room_02_corridor',
    targetPortalId: 'door_cell_entry',
    side: 'north',
    anchorX: 0.55,
    anchorZ: -2.0,
    ...cardinalOutwardNormal('north'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.2,
    isOpen: () => true,
  };
  const corridorSouth: DoorOpeningSpec = {
    portalId: 'door_cell_entry',
    targetRoom: 'room_01_cell',
    targetPortalId: 'door_cell_exit',
    side: 'south',
    anchorX: 0,
    anchorZ: 6.0,
    ...cardinalOutwardNormal('south'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.2,
    isOpen: () => true,
  };

  const p = computeNeighborPlacement(cellNorth, corridorSouth);
  approx(p.rotY, 0);
  approx(p.offsetX, 0.55);
  approx(p.offsetZ, -8.4);
  approx(p.bridgeDepth, 0.4);
  approx(p.jointX, 0.55);
  approx(p.jointZ, -2.2);
});

test('computeNeighborPlacement aligns East-to-West corridor & storage cleanly', () => {
  const corridorEast: DoorOpeningSpec = {
    portalId: 'door_to_storage',
    targetRoom: 'room_06_storage',
    targetPortalId: 'portal__room_06_storage__room_02_corridor',
    side: 'east',
    anchorX: 1.5,
    anchorZ: -2.35,
    ...cardinalOutwardNormal('east'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.2,
    isOpen: () => true,
  };
  const storageWest: DoorOpeningSpec = {
    portalId: 'portal__room_06_storage__room_02_corridor',
    targetRoom: 'room_02_corridor',
    targetPortalId: 'door_to_storage',
    side: 'west',
    anchorX: -2.3,
    anchorZ: 0,
    ...cardinalOutwardNormal('west'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.24,
    isOpen: () => true,
  };

  const p = computeNeighborPlacement(corridorEast, storageWest);
  approx(p.rotY, 0);
  approx(p.offsetX, 1.5 + 0.2 + 0.24 + 2.3);
  approx(p.offsetZ, -2.35);
  approx(p.bridgeDepth, 0.44);
});

test('computeNeighborPlacement rotates orthogonal portals (North to East) accurately', () => {
  const aNorth: DoorOpeningSpec = {
    portalId: 'a_n',
    targetRoom: 'room_11_junction',
    targetPortalId: 'b_e',
    side: 'north',
    anchorX: 0,
    anchorZ: -3.0,
    ...cardinalOutwardNormal('north'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.24,
    isOpen: () => true,
  };
  const bEast: DoorOpeningSpec = {
    portalId: 'b_e',
    targetRoom: 'room_10_well',
    targetPortalId: 'a_n',
    side: 'east',
    anchorX: 2.5,
    anchorZ: 0,
    ...cardinalOutwardNormal('east'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.24,
    isOpen: () => true,
  };

  const p = computeNeighborPlacement(aNorth, bEast);
  // Neighbor's east normal (1, 0) rotated by rotY must equal -aNorth (0, +1)
  const rotOut = rotateXZ(bEast.outX, bEast.outZ, p.rotY);
  approx(rotOut.x, 0);
  approx(rotOut.z, 1);

  // Neighbor's outer wall face transformed to Room A world must equal Room A's outer wall face (0, -3.24)
  const bOuter = rotateXZ(2.5 + 0.24, 0, p.rotY);
  approx(p.offsetX + bOuter.x, 0);
  approx(p.offsetZ + bOuter.z, -3.24);
});

test('worldToNeighborLocal preserves exact world position and forward vector across promotion', () => {
  const aNorth: DoorOpeningSpec = {
    portalId: 'a_n',
    targetRoom: 'room_11_junction',
    targetPortalId: 'b_w',
    side: 'north',
    anchorX: 1.0,
    anchorZ: -3.0,
    ...cardinalOutwardNormal('north'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.24,
    isOpen: () => true,
  };
  const bWest: DoorOpeningSpec = {
    portalId: 'b_w',
    targetRoom: 'room_10_well',
    targetPortalId: 'a_n',
    side: 'west',
    anchorX: -2.0,
    anchorZ: 0.5,
    ...cardinalOutwardNormal('west'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.24,
    isOpen: () => true,
  };

  const p = computeNeighborPlacement(aNorth, bWest);
  const worldX = 1.05;
  const worldZ = -3.3;
  const worldYaw = 0.35;

  const local = worldToNeighborLocal(worldX, worldZ, worldYaw, p);

  // Transform local back into A world space -> must recover exact worldX, worldZ
  const backPos = rotateXZ(local.x, local.z, p.rotY);
  approx(p.offsetX + backPos.x, worldX);
  approx(p.offsetZ + backPos.z, worldZ);

  // Forward direction (-sin(yaw), -cos(yaw)) transformed back must match original forward vector
  const fwdLocalX = -Math.sin(local.yaw);
  const fwdLocalZ = -Math.cos(local.yaw);
  const fwdBack = rotateXZ(fwdLocalX, fwdLocalZ, p.rotY);
  approx(fwdBack.x, -Math.sin(worldYaw));
  approx(fwdBack.z, -Math.cos(worldYaw));
});

test('resolveConnectedMovement blocks closed door but allows walking straight through open doorway', () => {
  const state = createInitialState(true);
  const bounds = { minX: -1.75, maxX: 1.75, minZ: -2.0, maxZ: 2.0 };
  const opening: DoorOpeningSpec = {
    portalId: 'door_cell_exit',
    targetRoom: 'room_02_corridor',
    targetPortalId: 'door_cell_entry',
    side: 'north',
    anchorX: 0.55,
    anchorZ: -2.0,
    ...cardinalOutwardNormal('north'),
    width: 0.9,
    height: 2.1,
    wallThickness: 0.2,
    isOpen: (s) => s.objects.cell_door === 'open',
  };

  // Closed door clamps at bounds.minZ + radius = -1.72
  const blocked = resolveConnectedMovement(0.55, -1.65, 0, -0.5, 0.28, bounds, [], [opening], state);
  approx(blocked.z, -1.72);
  assert.equal(detectCrossedOpening(blocked.x, blocked.z, [opening], state), null);

  // Open door lets player step straight into the doorway throat and cross the threshold plane
  const openState = { ...state, objects: { ...state.objects, cell_door: 'open' as const } };
  let px = 0.55;
  let pz = -1.65;
  let crossed: DoorOpeningSpec | null = null;
  for (let step = 0; step < 8; step++) {
    const next = resolveConnectedMovement(px, pz, 0, -0.1, 0.28, bounds, [], [opening], openState);
    px = next.x;
    pz = next.z;
    crossed = detectCrossedOpening(px, pz, [opening], openState);
    if (crossed) break;
  }
  assert.ok(crossed, 'Walking north through open cell doorway should trigger threshold crossing');
  assert.equal(crossed?.targetRoom, 'room_02_corridor');
  assert.ok(pz <= -2.24, `Expected player to cross outer wall seam (z <= -2.24), got z=${pz}`);

  // Slightly off-center approach within visible doorframe (x = 0.24 vs doorX = 0.55) funnels smoothly through
  let fx = 0.24;
  let fz = -1.65;
  let funnelCrossed: DoorOpeningSpec | null = null;
  for (let step = 0; step < 8; step++) {
    const next = resolveConnectedMovement(fx, fz, 0, -0.1, 0.28, bounds, [], [opening], openState);
    fx = next.x;
    fz = next.z;
    funnelCrossed = detectCrossedOpening(fx, fz, [opening], openState);
    if (funnelCrossed) break;
  }
  assert.ok(funnelCrossed, 'Slightly off-center approach inside doorframe should smoothly funnel through doorway');
  assert.equal(funnelCrossed?.targetRoom, 'room_02_corridor');

  // Walking north away from the doorway (x = -1.0) must still be blocked by the solid wall!
  const wallHit = resolveConnectedMovement(-1.0, -1.65, 0, -0.5, 0.28, bounds, [], [opening], openState);
  approx(wallHit.z, -1.72);
});

test('all 47 campaign rooms have valid reciprocal connections with non-overlapping wall sides', () => {
  const roomIds = Object.keys(CAMPAIGN_ROOMS);
  assert.equal(roomIds.length, 47);

  for (const id of roomIds) {
    const room = CAMPAIGN_ROOMS[id as keyof typeof CAMPAIGN_ROOMS];
    const usedSides = new Set<string>();
    for (const conn of room.connections) {
      assert.ok(
        !usedSides.has(conn.side),
        `Room ${id} has duplicate connection on side ${conn.side}`,
      );
      usedSides.add(conn.side);

      const target = CAMPAIGN_ROOMS[conn.targetRoom];
      assert.ok(target, `Room ${id} connects to missing room ${conn.targetRoom}`);
      const back = target.connections.find((c) => c.targetRoom === id);
      assert.ok(back, `Missing reciprocal connection from ${conn.targetRoom} back to ${id}`);
    }
  }
});
