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
import { AMBIENCE_PRESET_LIST, resolveRoomAmbiencePreset } from '../engine/audio';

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

test('All 12 ambience presets are reachable across the 47 campaign rooms', () => {
  const used = new Set(
    Object.values(CAMPAIGN_ROOMS).map((r) => resolveRoomAmbiencePreset(r.levelId, r.id)),
  );
  for (const preset of AMBIENCE_PRESET_LIST) {
    assert.ok(used.has(preset), `Ambience preset "${preset}" is unreachable across the 47 rooms`);
  }
  assert.equal(used.size, AMBIENCE_PRESET_LIST.length);
});

test('Campaign stashes and mechanisms emit material-aware opening SFX and tactile repeat SFX', () => {
  const expectedOpenSfx: Record<string, string> = {
    locker: 'metal_open',
    cabinet: 'metal_open',
    barrel: 'metal_clank',
    crate: 'wood_crate_lid',
    drawer: 'wood_drawer',
    brick: 'wood_drawer',
  };
  const testedKinds = new Set<string>();
  const mechGatedRooms = new Set(['room_32_evidence', 'room_55_office', 'room_56_booth']);

  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    if (
      !room.stash ||
      room.stash.requiresItem ||
      mechGatedRooms.has(room.id) ||
      testedKinds.has(room.stash.containerType)
    ) {
      continue;
    }
    let s = transitionRoom(createInitialState(true), room.id, null);
    // Pre-populate givesItem so we exercise the container-open branch directly
    if (room.stash.givesItem) {
      s = { ...s, campaignItems: [...s.campaignItems, room.stash.givesItem] };
    }
    const first = interactWithObject(s, `${room.id}__stash`);
    assert.equal(
      first.sound,
      expectedOpenSfx[room.stash.containerType],
      `Expected ${room.id} (${room.stash.containerType}) to emit ${expectedOpenSfx[room.stash.containerType]}`,
    );

    const repeat = interactWithObject(first.state, `${room.id}__stash`);
    const expectedRepeat =
      room.stash.containerType === 'locker' ||
      room.stash.containerType === 'cabinet' ||
      room.stash.containerType === 'barrel'
        ? 'metal_latch'
        : 'wood_knock';
    assert.equal(
      repeat.sound,
      expectedRepeat,
      `Expected already-searched ${room.id} stash to emit ${expectedRepeat}, got ${repeat.sound}`,
    );
    testedKinds.add(room.stash.containerType);
  }

  assert.ok(testedKinds.size >= 3, `Expected to test at least 3 stash container types, got ${testedKinds.size}`);

  // Re-interacting with an already-active mechanism should emit tactile feedback
  let s = transitionRoom(createInitialState(true), 'room_10_well', null);
  s = interactWithObject(s, 'room_10_well__stash').state;
  const firstMech = interactWithObject(s, 'room_10_well__mech');
  assert.equal(firstMech.state.campaignObjects['room_10_well__mech'], 'active');
  const repeatMech = interactWithObject(firstMech.state, 'room_10_well__mech');
  assert.ok(
    repeatMech.sound === 'switch' || repeatMech.sound === 'metal_latch',
    `Expected repeat interaction on active mechanism to emit switch/metal_latch, got ${repeatMech.sound}`,
  );
});

test('Campaign relics, archive pedestals, key/tool pickups, and chapter exits emit specialized SFX', () => {
  // Stash tool pickup -> pickup_metal; relic 1 -> pickup_metal
  let s = transitionRoom(createInitialState(true), 'room_06_storage', null);
  const crowbar = interactWithObject(s, 'room_06_storage__stash');
  assert.equal(crowbar.sound, 'pickup_metal');
  s = interactWithObject(crowbar.state, 'room_06_storage__mech').state;
  const firstRelic = interactWithObject(s, 'collectible_01');
  assert.equal(firstRelic.sound, 'pickup_metal');

  // 6th relic pickup -> archive_chime
  const almostAll: typeof s = {
    ...s,
    collectibles: COLLECTIBLE_ORDER.slice(1),
  };
  const sixthRelic = interactWithObject(almostAll, 'collectible_01');
  assert.equal(sixthRelic.sound, 'archive_chime');

  // Key pickup -> metal_key_jingle
  const boothState = submitCampaignKeypad(
    transitionRoom(createInitialState(true), 'room_56_booth', null),
    'room_56_booth',
    '7062',
  ).state;
  const keyPickup = interactWithObject(boothState, 'room_56_booth__stash');
  assert.equal(keyPickup.sound, 'metal_key_jingle');

  // Portal into Hidden Archive -> archive_chime; pedestals 1..5 -> relic_place; 6th -> archive_chime
  let arch = transitionRoom(createInitialState(true), 'room_57_gate', null);
  arch = { ...arch, collectibles: [...COLLECTIBLE_ORDER] };
  const enterArchive = interactWithObject(arch, 'portal__room_57_gate__room_99_archive');
  assert.equal(enterArchive.sound, 'archive_chime');
  arch = enterArchive.state;
  for (let i = 1; i <= 5; i++) {
    const res = interactWithObject(arch, `archive_slot_${i}`);
    assert.equal(res.sound, 'relic_place');
    arch = res.state;
  }
  const sixthSlot = interactWithObject(arch, 'archive_slot_6');
  assert.equal(sixthSlot.sound, 'archive_chime');
  const repeatSlot = interactWithObject(sixthSlot.state, 'archive_slot_1');
  assert.equal(repeatSlot.sound, 'archive_chime');

  // Chapter exit portal -> door_heavy
  let l2Exit = transitionRoom(createInitialState(true), 'room_17_outgate', null);
  l2Exit = { ...l2Exit, campaignObjects: { ...l2Exit.campaignObjects, room_17_outgate__mech: 'active' } };
  const crossChapter = interactWithObject(l2Exit, 'portal__room_17_outgate__room_20_street');
  assert.equal(crossChapter.sound, 'door_heavy');
});

test('L1 Rooms 1-5 tactile interactions emit surface-accurate specialized SFX', () => {
  let s = createInitialState(true);
  // Locked cell door rattle
  assert.equal(interactWithObject(s, 'cell_door').sound, 'metal_bar_rattle');

  // Toilet tank -> metal_sliver -> empty water_slosh
  s = interactWithObject(s, 'toilet_tank').state;
  const sliver = interactWithObject(s, 'toilet_tank');
  assert.equal(sliver.sound, 'pickup_metal');
  assert.equal(interactWithObject(sliver.state, 'toilet_tank').sound, 'water_slosh');
  s = sliver.state;

  // Roll mat -> pry bed board -> half_key -> pry brick hook
  const matRoll = interactWithObject(s, 'mat');
  assert.equal(matRoll.sound, 'mat_roll');
  assert.equal(interactWithObject(matRoll.state, 'mat').sound, 'cloth_rustle');
  const boardLift = interactWithObject(matRoll.state, 'bed_board');
  assert.equal(boardLift.sound, 'wood_board_lift');
  const halfKey = interactWithObject(boardLift.state, 'bed_board');
  assert.equal(halfKey.sound, 'metal_key_jingle');
  const hookPry = interactWithObject(halfKey.state, 'hook');
  assert.equal(hookPry.sound, 'pry_brick');

  // Guard room hidden drawer, keycard, back door beep, breaker pull
  let guard = transitionRoom(createInitialState(true), 'room_03_guard', null);
  const drawer = interactWithObject(guard, 'hidden_drawer');
  assert.equal(drawer.sound, 'wood_drawer');
  const card = interactWithObject(drawer.state, 'key_card');
  assert.equal(card.sound, 'pickup_small');
  const backDoor = interactWithObject(card.state, 'back_door');
  assert.equal(backDoor.sound, 'card_beep');

  const yard = transitionRoom(createInitialState(true), 'room_04_yard', null);
  const breaker = interactWithObject(yard, 'breaker');
  assert.equal(breaker.sound, 'electric_breaker');
});

