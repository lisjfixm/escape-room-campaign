import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isMetalDeckRoom,
  resolveRoomFootstepSurface,
  SOUND_EFFECT_LIST,
} from '../engine/audio';
import { CAMPAIGN_ROOMS, COLLECTIBLE_ORDER } from './campaignData';
import {
  computeCampaignPropPlacement,
  ensureSafeSpawn,
  isWalkablePoint,
  RectCollider,
  resolvePlayerMovement,
  RoomBounds,
} from './collision';
import { RoomId } from './types';

const PLAYER_RADIUS = 0.28;

test('resolvePlayerMovement slides cleanly around tight corners and stays inside room bounds', () => {
  const bounds: RoomBounds = { minX: -2, maxX: 2, minZ: -2, maxZ: 2 };
  const colliders: RectCollider[] = [
    { minX: -2, maxX: -0.9, minZ: -0.6, maxZ: 0.6, id: 'west_crate' },
    { minX: -1.1, maxX: 0.2, minZ: -2, maxZ: -1.1, id: 'north_desk' },
  ];

  const moved = resolvePlayerMovement(-0.5, -0.5, -0.8, -0.8, PLAYER_RADIUS, bounds, colliders);
  assert.equal(isWalkablePoint(moved.x, moved.z, PLAYER_RADIUS, bounds, colliders), true);
  assert.ok(moved.x >= bounds.minX + PLAYER_RADIUS - 1e-6);
  assert.ok(moved.z >= bounds.minZ + PLAYER_RADIUS - 1e-6);
});

test('ensureSafeSpawn rescues an overlapping spawn point to a nearby collision-free position', () => {
  const bounds: RoomBounds = { minX: -2.5, maxX: 2.5, minZ: -2.5, maxZ: 2.5 };
  const colliders: RectCollider[] = [
    { minX: -2.0, maxX: -1.1, minZ: -0.5, maxZ: 0.5, id: 'blocking_stash' },
  ];

  // Intended spawn overlaps the blocking_stash collider
  assert.equal(isWalkablePoint(-1.4, 0, PLAYER_RADIUS, bounds, colliders), false);
  const safe = ensureSafeSpawn(-1.4, 0, PLAYER_RADIUS, bounds, colliders);
  assert.equal(isWalkablePoint(safe.x, safe.z, PLAYER_RADIUS, bounds, colliders), true);
});

test('all 42 procedural campaign rooms keep portal spawns and default spawns collision-free', () => {
  const bespokeL1 = new Set<RoomId>([
    'room_01_cell',
    'room_02_corridor',
    'room_03_guard',
    'room_04_yard',
    'room_05_gate',
  ]);

  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    if (bespokeL1.has(room.id)) continue;

    const [W, D] = room.dimensions;
    const bounds: RoomBounds = { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 };
    const usedSides = new Set(room.connections.map((c) => c.side));
    const placement = computeCampaignPropPlacement(
      W,
      D,
      usedSides,
      room.clues.length,
      Boolean(room.collectibleId),
    );

    const colliders: RectCollider[] = [];
    const swX = -W / 2 + 0.68;
    const swZ = D / 2 - 0.72;
    const neX = W / 2 - 0.72;
    const neZ = -D / 2 + 0.72;
    const seX = W / 2 - 0.72;
    const seZ = D / 2 - 0.72;

    if (room.id === 'room_99_archive') {
      colliders.push({ minX: -0.95, maxX: 0.95, minZ: -1.25, maxZ: 0.55, id: 'archive_dais' });
      const radius = 2.25;
      COLLECTIBLE_ORDER.forEach((_cid, i) => {
        const angle = -Math.PI * 0.36 + (i / 5) * (Math.PI * 1.48);
        const px = Math.sin(angle) * radius;
        const pz = -0.35 - Math.cos(angle) * radius;
        colliders.push({ minX: px - 0.32, maxX: px + 0.32, minZ: pz - 0.32, maxZ: pz + 0.32, id: `arch_slot_${i}` });
      });
    } else if (room.theme === 'dock' && W >= 7.5) {
      const c1Z = -Math.max(D * 0.28, 2.05);
      const c2Z = Math.max(D * 0.29, 2.15);
      colliders.push({ minX: -W / 2, maxX: -W / 2 + 1.72, minZ: c1Z - 1.55, maxZ: c1Z + 1.55, id: 'container_1' });
      colliders.push({ minX: W / 2 - 1.68, maxX: W / 2, minZ: c2Z - 1.45, maxZ: c2Z + 1.45, id: 'container_2' });
    } else {
      colliders.push({ minX: swX - 0.35, maxX: swX + 0.35, minZ: swZ - 0.35, maxZ: swZ + 0.35, id: 'crate_sw' });
      colliders.push({ minX: seX - 0.34, maxX: seX + 0.34, minZ: seZ - 0.34, maxZ: seZ + 0.34, id: 'drum_se' });
      if (W >= 4.4 && (room.theme === 'precinct' || room.theme === 'town' || room.theme === 'dock' || room.archetype === 'C' || room.archetype === 'K')) {
        colliders.push({ minX: neX - 0.75, maxX: neX + 0.45, minZ: neZ - 0.22, maxZ: neZ + 0.42, id: 'desk_ne' });
      }
    }

    placement.cluePositions.forEach((pos, i) => {
      colliders.push({ minX: pos.x - 0.28, maxX: pos.x + 0.28, minZ: pos.z - 0.26, maxZ: pos.z + 0.26, id: `clue_${i}` });
    });
    if (room.stash) {
      const { x: stX, z: stZ } = placement.stashPos;
      colliders.push({ minX: stX - 0.4, maxX: stX + 0.4, minZ: stZ - 0.42, maxZ: stZ + 0.42, id: 'stash_box' });
    }
    if (room.collectibleId) {
      const { x: cx, z: cz } = placement.collectiblePos;
      colliders.push({ minX: cx - 0.36, maxX: cx + 0.36, minZ: cz - 0.36, maxZ: cz + 0.36, id: 'collectible_plinth' });
    }

    // Verify every active portal spawn is completely walkable (no stash or pedestal overlap!)
    for (const conn of room.connections) {
      const spawn =
        conn.side === 'north'
          ? { x: 0, z: -D / 2 + 0.9 }
          : conn.side === 'south'
            ? { x: 0, z: D / 2 - 0.9 }
            : conn.side === 'east'
              ? { x: W / 2 - 0.9, z: 0 }
              : { x: -W / 2 + 0.9, z: 0 };
      assert.equal(
        isWalkablePoint(spawn.x, spawn.z, PLAYER_RADIUS, bounds, colliders),
        true,
        `${room.id} ${conn.side} portal spawn (${spawn.x.toFixed(2)}, ${spawn.z.toFixed(2)}) overlaps collider`,
      );
    }

    // Verify default spawn is also completely walkable
    const defaultSpawn = usedSides.has('south')
      ? { x: 0, z: D / 2 - 1.15 }
      : usedSides.has('west')
        ? { x: -W / 2 + 1.15, z: 0 }
        : { x: 0, z: D * 0.28 };
    assert.equal(
      isWalkablePoint(defaultSpawn.x, defaultSpawn.z, PLAYER_RADIUS, bounds, colliders),
      true,
      `${room.id} defaultSpawn (${defaultSpawn.x.toFixed(2)}, ${defaultSpawn.z.toFixed(2)}) overlaps collider`,
    );

    // Verify wall-mounted mechanisms do not overlap east doorways
    if (
      room.mechanism &&
      room.mechanism.kind !== 'archive_console' &&
      room.mechanism.kind !== 'hoist' &&
      usedSides.has('east')
    ) {
      assert.ok(
        Math.abs(placement.wallMechPos.z) >= 0.95,
        `${room.id} wall mechanism z=${placement.wallMechPos.z} too close to east doorway`,
      );
    }
  }
});

test('surface-aware footstep resolution maps wood, gravel/metal, stone, and drained sewer water accurately', () => {
  // Wooden planks & interiors (including room_54_plank which also has hasWater=true)
  assert.equal(resolveRoomFootstepSurface('room_54_plank'), 'step_wood');
  assert.equal(resolveRoomFootstepSurface('room_43_crew'), 'step_wood');
  assert.equal(resolveRoomFootstepSurface('room_55_office'), 'step_wood');
  assert.equal(resolveRoomFootstepSurface('room_21_grocery'), 'step_wood');
  assert.equal(resolveRoomFootstepSurface('room_99_archive'), 'step_wood');

  // Outdoor gravel/cobble yards & steel railcars/catwalks
  assert.equal(resolveRoomFootstepSurface('room_04_yard'), 'step_gravel');
  assert.equal(resolveRoomFootstepSurface('room_20_street'), 'step_gravel');
  assert.equal(resolveRoomFootstepSurface('room_40_carA'), 'step_gravel');
  assert.equal(isMetalDeckRoom('room_40_carA'), true);
  assert.equal(isMetalDeckRoom('room_36_mezzanine'), true);
  assert.equal(isMetalDeckRoom('room_01_cell'), false);

  // Sewer water transitions to stone once drained
  assert.equal(resolveRoomFootstepSurface('room_10_well', { waterDrained: false }), 'step_water');
  assert.equal(resolveRoomFootstepSurface('room_10_well', { waterDrained: true }), 'step_stone');
  assert.equal(resolveRoomFootstepSurface('room_12_pump', { waterDrained: true }), 'step_stone');

  // Stone interiors
  assert.equal(resolveRoomFootstepSurface('room_01_cell'), 'step_stone');
  assert.equal(resolveRoomFootstepSurface('room_30_lobby'), 'step_stone');

  // Every single one of the 47 rooms resolves to a valid registered SoundEffect
  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const sfx = resolveRoomFootstepSurface(roomId);
    assert.ok(SOUND_EFFECT_LIST.includes(sfx), `Invalid footstep SFX ${sfx} for ${roomId}`);
  }
});
