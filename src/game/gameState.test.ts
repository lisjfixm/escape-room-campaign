import test from 'node:test';
import assert from 'node:assert/strict';
import {
  combineItems,
  createInitialState,
  getCurrentObjective,
  interactWithObject,
  submitKeypadCode,
} from './gameState';
import { isPointInLightZone, resolvePlayerMovement } from './collision';
import { CODES } from './catalog';

test('Room 1: complete cell escape sequence and guard checks', () => {
  let s = createInitialState(true);
  assert.equal(s.currentRoom, 'room_01_cell');

  // Cannot open cell door before meal slot & hook
  s = interactWithObject(s, 'cell_door').state;
  assert.equal(s.objects.cell_door, 'closed');

  // Cannot pry bed_board before lifting mat
  s = interactWithObject(s, 'bed_board').state;
  assert.equal(s.objects.bed_board, 'closed');

  // Open toilet tank -> take metal_sliver
  s = interactWithObject(s, 'toilet_tank').state;
  assert.equal(s.objects.toilet_tank, 'open');
  s = interactWithObject(s, 'toilet_tank').state;
  assert.equal(s.objects.metal_sliver, 'taken');
  assert.ok(s.inventory.includes('metal_sliver'));

  // Lift mat -> pry bed_board -> take half_key
  s = interactWithObject(s, 'mat').state;
  assert.equal(s.objects.mat, 'lifted');
  s = interactWithObject(s, 'bed_board').state;
  assert.equal(s.objects.bed_board, 'open');
  s = interactWithObject(s, 'half_key').state;
  assert.ok(s.inventory.includes('half_key'));

  // Take hook from south wall brick crack & pillow note
  s = interactWithObject(s, 'hook').state;
  assert.ok(s.inventory.includes('hook'));
  s = interactWithObject(s, 'note_pillow').state;
  assert.ok(s.discoveredClues.includes('clue_note_pillow'));

  // Open meal slot -> unlock cell door -> enter corridor
  s = interactWithObject(s, 'meal_slot').state;
  assert.equal(s.objects.meal_slot, 'open');
  s = interactWithObject(s, 'cell_door').state;
  assert.equal(s.objects.cell_door, 'open');

  const res = interactWithObject(s, 'cell_door');
  s = res.state;
  assert.equal(s.currentRoom, 'room_02_corridor');
  assert.ok(s.visitedRooms.includes('room_02_corridor'));
  assert.equal(res.transitionToRoom?.roomId, 'room_02_corridor');
});

test('Full 5-room walkthrough from cell to victory through guard room, yard, and gatehouse', () => {
  let s = createInitialState(true);

  // Room 1 fast setup
  s = interactWithObject(s, 'toilet_tank').state;
  s = interactWithObject(s, 'metal_sliver').state;
  s = interactWithObject(s, 'mat').state;
  s = interactWithObject(s, 'bed_board').state;
  s = interactWithObject(s, 'half_key').state;
  s = interactWithObject(s, 'hook').state;
  s = interactWithObject(s, 'meal_slot').state;
  s = interactWithObject(s, 'cell_door').state;
  s = interactWithObject(s, 'cell_door').state;
  assert.equal(s.currentRoom, 'room_02_corridor');

  // Room 2: closet hide, hydrant rope, floor grate half_key_2, combine key, padlock, guard_key, end_gate
  s = interactWithObject(s, 'closet').state;
  assert.equal(s.objects.closet, 'open');
  s = interactWithObject(s, 'closet').state;
  assert.equal(s.isHidingInCloset, true);
  s = interactWithObject(s, 'closet').state;
  assert.equal(s.isHidingInCloset, false);

  s = interactWithObject(s, 'hydrant').state;
  s = interactWithObject(s, 'rope').state;
  assert.ok(s.inventory.includes('rope'));

  s = interactWithObject(s, 'floor_grate').state;
  s = interactWithObject(s, 'half_key_2').state;
  s = combineItems(s, 'half_key', 'half_key_2').state;
  assert.ok(s.inventory.includes('repaired_key'));
  assert.ok(!s.inventory.includes('half_key'));

  s = interactWithObject(s, 'board_padlock').state;
  assert.equal(s.objects.board_padlock, 'unlocked');
  s = interactWithObject(s, 'guard_key').state;
  assert.ok(s.inventory.includes('guard_key'));

  s = interactWithObject(s, 'end_gate').state;
  assert.equal(s.objects.end_gate, 'open');
  s = interactWithObject(s, 'end_gate').state;
  assert.equal(s.currentRoom, 'room_03_guard');

  // Room 3: monitor toggle, drawers, tools, key_locker keypad, back_door
  s = interactWithObject(s, 'monitor').state;
  assert.equal(s.objects.monitor, 'view_yard');
  s = interactWithObject(s, 'file_drawer').state;
  assert.equal(s.objects.file_drawer, 'open');
  s = interactWithObject(s, 'hidden_drawer').state;
  s = interactWithObject(s, 'key_card').state;
  s = interactWithObject(s, 'screwdriver').state;
  s = interactWithObject(s, 'flashlight').state;

  // Wrong code stays locked
  s = submitKeypadCode(s, 'key_locker', '0000').state;
  assert.equal(s.objects.key_locker, 'locked');
  // Correct code unlocks
  s = submitKeypadCode(s, 'key_locker', CODES.key_locker).state;
  assert.equal(s.objects.key_locker, 'open');
  s = interactWithObject(s, 'main_key').state;
  s = interactWithObject(s, 'master_key').state;
  s = interactWithObject(s, 'breaker_map').state;

  s = interactWithObject(s, 'back_door').state;
  assert.equal(s.objects.back_door, 'open');
  s = interactWithObject(s, 'back_door').state;
  assert.equal(s.currentRoom, 'room_04_yard');

  // Room 4: electrified fence blocks & raises alert when breaker is ON
  const alertsBefore = s.alertsTriggered;
  s = interactWithObject(s, 'fence').state;
  assert.equal(s.objects.fence, 'intact');
  assert.equal(s.alertsTriggered, alertsBefore + 1);

  // Open toolbox, take tools, test rope_hook combination too
  s = interactWithObject(s, 'toolbox').state;
  assert.equal(s.objects.toolbox, 'open');
  s = interactWithObject(s, 'wire_cutter').state;
  s = interactWithObject(s, 'iron_hook').state;
  s = interactWithObject(s, 'rope_clip').state;
  s = combineItems(s, 'rope', 'iron_hook').state;
  assert.ok(s.inventory.includes('rope_hook'));

  // Turn off breaker -> cut fence -> enter gatehouse
  s = interactWithObject(s, 'breaker').state;
  assert.equal(s.objects.breaker, 'off');
  s = interactWithObject(s, 'fence').state;
  assert.equal(s.objects.fence, 'cut');
  s = interactWithObject(s, 'fence').state;
  assert.equal(s.currentRoom, 'room_05_gate');

  // Room 5: must have BOTH dual keys AND keypad unlocked
  s = interactWithObject(s, 'key_slots').state;
  assert.equal(s.objects.key_slots, 'inserted');
  assert.equal(s.objects.main_gate, 'closed');

  s = submitKeypadCode(s, 'gate_keypad', CODES.gate_keypad).state;
  assert.equal(s.objects.keypad, 'unlocked');
  assert.equal(s.objects.main_gate, 'open');
  assert.equal(s.objects.barrier, 'up');
  assert.ok(getCurrentObjective(s).includes('逃離監獄'));

  // Walk through open gate -> victory!
  s = interactWithObject(s, 'main_gate').state;
  assert.equal(s.phase, 'gameover');
  assert.ok(s.victorySnapshot !== null);
});

test('Collision clamping and light zone detection work accurately', () => {
  const bounds = { minX: -1.75, maxX: 1.75, minZ: -2.0, maxZ: 2.0 };
  const colliders = [{ minX: 0.7, maxX: 1.75, minZ: -1.0, maxZ: 1.0 }];

  // Moving into wall clamps cleanly at wall minus radius
  const hitWall = resolvePlayerMovement(-1.4, 0, -1.0, 0, 0.35, bounds, colliders);
  assert.ok(Math.abs(hitWall.x - (-1.75 + 0.35)) < 1e-6);

  // Moving into bed collider pushes player outside
  const hitBed = resolvePlayerMovement(0.3, 0, 0.4, 0, 0.35, bounds, colliders);
  assert.ok(hitBed.x <= 0.7 - 0.35 + 1e-6);

  // Spotlight zone math
  assert.equal(isPointInLightZone(0.5, 0.5, 0, 0, 1.0), true);
  assert.equal(isPointInLightZone(2.0, 0, 0, 0, 1.0), false);
});
