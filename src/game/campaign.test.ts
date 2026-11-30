import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CAMPAIGN_CLUES,
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
  COLLECTIBLES_META,
} from './campaignData';
import { ROOM_ORDER } from './catalog';
import { createInitialState, interactWithObject, transitionRoom } from './gameState';
import { submitCampaignKeypad } from './campaignState';
import { RoomId } from './types';

test('Campaign blueprint defines exactly 7 chapters (6 main + 1 hidden) and 47 unique rooms', () => {
  assert.equal(CAMPAIGN_LEVELS.length, 7);
  assert.equal(ROOM_ORDER.length, 47);
  assert.equal(Object.keys(CAMPAIGN_ROOMS).length, 47);
  assert.equal(new Set(ROOM_ORDER).size, 47);
  assert.equal(COLLECTIBLE_ORDER.length, 6);
  assert.ok(Object.keys(ALL_CAMPAIGN_CLUES).length >= 40);
});

test('All 47 rooms form a single bidirectionally connected graph with zero broken portals', () => {
  const rooms = Object.values(CAMPAIGN_ROOMS);

  // Every connection must point to a valid room and have a matching return edge
  for (const room of rooms) {
    assert.ok(room.connections.length >= 1, `${room.id} must have at least 1 connection`);
    for (const conn of room.connections) {
      const target = CAMPAIGN_ROOMS[conn.targetRoom];
      assert.ok(target, `${room.id} points to missing room ${conn.targetRoom}`);
      const reverse = target.connections.find((c) => c.targetRoom === room.id);
      assert.ok(
        reverse,
        `Missing bidirectional return portal from ${target.id} back to ${room.id}`,
      );
    }
  }

  // BFS from room_01_cell must reach ALL 47 rooms!
  const visited = new Set<RoomId>(['room_01_cell']);
  const queue: RoomId[] = ['room_01_cell'];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const conn of CAMPAIGN_ROOMS[cur].connections) {
      if (!visited.has(conn.targetRoom)) {
        visited.add(conn.targetRoom);
        queue.push(conn.targetRoom);
      }
    }
  }
  assert.equal(visited.size, 47, `Expected all 47 rooms reachable, got ${visited.size}`);
});

test('L1 branch room_06_storage yields collectible_01 and returns cleanly to corridor', () => {
  let s = createInitialState(true);
  s = transitionRoom(s, 'room_02_corridor', null);
  s = interactWithObject(s, 'door_to_storage').state;
  assert.equal(s.currentRoom, 'room_06_storage');

  // Cannot take collectible before opening hoist mechanism
  s = interactWithObject(s, 'collectible_01').state;
  assert.equal(s.collectibles.length, 0);

  // Open stash -> get crowbar -> open hoist -> take collectible_01
  s = interactWithObject(s, 'room_06_storage__stash').state;
  assert.ok(s.campaignItems.includes('storage_crowbar'));
  s = interactWithObject(s, 'room_06_storage__mech').state;
  assert.equal(s.campaignObjects['room_06_storage__mech'], 'active');
  s = interactWithObject(s, 'collectible_01').state;
  assert.ok(s.collectibles.includes('collectible_01'));

  // Return to corridor
  s = interactWithObject(s, 'portal__room_06_storage__room_02_corridor').state;
  assert.equal(s.currentRoom, 'room_02_corridor');
});

test('L2 Sewer, L3 Town keypad, L6 Normal Ending, and Hidden Archive True Ending work end-to-end', () => {
  let s = createInitialState(true);

  // Test L2 Well -> Junction -> Pump valve/fuse progression
  s = transitionRoom(s, 'room_10_well', null);
  s = interactWithObject(s, 'room_10_well__stash').state;
  assert.ok(s.campaignItems.includes('sewer_wrench'));
  s = interactWithObject(s, 'room_10_well__mech').state;
  s = interactWithObject(s, 'portal__room_10_well__room_11_junction').state;
  assert.equal(s.currentRoom, 'room_11_junction');

  // Test L3 Pharmacy keypad (wrong code rejected, 3815 accepted)
  s = transitionRoom(s, 'room_23_pharmacy', null);
  s = submitCampaignKeypad(s, 'room_23_pharmacy', '9999').state;
  assert.notEqual(s.campaignObjects['room_23_pharmacy__mech'], 'active');
  s = submitCampaignKeypad(s, 'room_23_pharmacy', '3815').state;
  assert.equal(s.campaignObjects['room_23_pharmacy__mech'], 'active');

  // Test L6 Gate Normal Ending (without all 6 collectibles)
  let sNormal = transitionRoom(s, 'room_56_booth', null);
  sNormal = {
    ...sNormal,
    campaignItems: [...sNormal.campaignItems, 'dock_key_alpha'],
  };
  sNormal = submitCampaignKeypad(sNormal, 'room_56_booth', '7062').state;
  sNormal = interactWithObject(sNormal, 'room_56_booth__stash').state;
  assert.ok(sNormal.campaignItems.includes('dock_key_beta'));
  sNormal = interactWithObject(sNormal, 'portal__room_56_booth__room_57_gate').state;
  assert.equal(sNormal.currentRoom, 'room_57_gate');

  // Cannot enter Hidden Archive without 6 collectibles
  const blockedArchive = interactWithObject(sNormal, 'portal__room_57_gate__room_99_archive').state;
  assert.equal(blockedArchive.currentRoom, 'room_57_gate');

  // Open main dock gate -> Normal Ending
  sNormal = interactWithObject(sNormal, 'room_57_gate__mech').state;
  sNormal = interactWithObject(sNormal, 'room_57_gate__final_exit').state;
  assert.equal(sNormal.phase, 'gameover');
  assert.equal(sNormal.endingType, 'normal');

  // Test True Ending with all 6 collectibles placed in room_99_archive
  let sTrue = transitionRoom(createInitialState(true), 'room_57_gate', null);
  sTrue = {
    ...sTrue,
    collectibles: [...COLLECTIBLE_ORDER],
  };
  sTrue = interactWithObject(sTrue, 'portal__room_57_gate__room_99_archive').state;
  assert.equal(sTrue.currentRoom, 'room_99_archive');

  // Console rejects before all 6 placed
  sTrue = interactWithObject(sTrue, 'room_99_archive__mech').state;
  assert.equal(sTrue.phase, 'playing');

  // Place all 6 collectibles onto golden pedestals
  for (let i = 1; i <= 6; i++) {
    sTrue = interactWithObject(sTrue, `archive_slot_${i}`).state;
  }
  assert.equal(sTrue.placedCollectibles.length, 6);

  // Activate Master Archive Console -> True Ending!
  sTrue = interactWithObject(sTrue, 'room_99_archive__mech').state;
  assert.equal(sTrue.phase, 'gameover');
  assert.equal(sTrue.endingType, 'true');
  assert.equal(sTrue.victorySnapshot?.collectiblesFound, 6);
  assert.equal(Object.keys(COLLECTIBLES_META).length, 6);
});
