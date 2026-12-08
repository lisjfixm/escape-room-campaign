import assert from 'node:assert/strict';
import test from 'node:test';
import {
  combineItems,
  createInitialState,
  interactWithObject,
  submitKeypadCode,
} from './gameState';
import { enterCampaignRoom, submitCampaignKeypad } from './campaignState';
import { planNextAutoPlayStep } from './autoPlayPlanner';
import { GameState } from './types';

function executeAutoPlayAction(state: GameState, collectRelics: boolean): GameState {
  const action = planNextAutoPlayStep(state, { collectRelics, inDanger: false });
  switch (action.kind) {
    case 'dismiss_modal':
      return { ...state, activeModal: null };
    case 'submit_l1_keypad':
      return submitKeypadCode(state, action.target, action.code).state;
    case 'submit_campaign_keypad':
      return submitCampaignKeypad(state, action.roomId, action.code).state;
    case 'combine_items':
      return combineItems(state, action.itemA, action.itemB).state;
    case 'continue_next_level':
      return enterCampaignRoom(
        { ...state, phase: 'playing', victorySnapshot: null, endingType: null },
        action.nextRoom,
        null,
      );
    case 'leave_closet':
      return { ...state, isHidingInCloset: false };
    case 'interact_object':
      return interactWithObject(state, action.objectId).state;
    case 'wait_safe':
    case 'complete':
      return state;
  }
}

test('autoPlayPlanner: completes entire 7-chapter 47-room campaign to True Ending with all 6 relics', () => {
  let state = createInitialState(true);
  const maxSteps = 220;
  let steps = 0;

  while (steps < maxSteps) {
    const action = planNextAutoPlayStep(state, { collectRelics: true, inDanger: false });
    if (action.kind === 'complete') break;
    state = executeAutoPlayAction(state, true);
    steps++;
  }

  assert.equal(state.phase, 'gameover', `Expected gameover after ${steps} steps, stuck in ${state.currentRoom}`);
  assert.equal(state.endingType, 'true', `Expected True Ending, got ${state.endingType} in ${state.currentRoom}`);
  assert.equal(state.collectibles.length, 6, 'Should collect all 6 hidden relics');
  assert.equal(state.placedCollectibles.length, 6, 'Should place all 6 relics on archive pedestals');
  assert.equal(state.currentRoom, 'room_99_archive');
  assert.ok(steps < maxSteps, `Should complete cleanly within step bound (took ${steps})`);
});

test('autoPlayPlanner: mainline fast route completes campaign cleanly to Normal Ending', () => {
  let state = createInitialState(true);
  const maxSteps = 200;
  let steps = 0;

  while (steps < maxSteps) {
    const action = planNextAutoPlayStep(state, { collectRelics: false, inDanger: false });
    if (action.kind === 'complete') break;
    state = executeAutoPlayAction(state, false);
    steps++;
  }

  assert.equal(state.phase, 'gameover');
  assert.equal(state.endingType, 'normal');
  assert.equal(state.currentRoom, 'room_57_gate');
  assert.ok(steps < maxSteps, `Normal route took ${steps} steps`);
});

test('autoPlayPlanner: corridor stealth ducks into closet during spotlight danger and exits when safe', () => {
  let state = createInitialState(true);
  state = {
    ...state,
    currentRoom: 'room_02_corridor',
    objects: { ...state.objects, cell_door: 'open', closet: 'open' },
  };

  const hideAction = planNextAutoPlayStep(state, { collectRelics: true, inDanger: true });
  assert.equal(hideAction.kind, 'interact_object');
  if (hideAction.kind === 'interact_object') {
    assert.equal(hideAction.objectId, 'closet');
  }

  const hiddenState = { ...state, isHidingInCloset: true };
  const waitAction = planNextAutoPlayStep(hiddenState, { collectRelics: true, inDanger: true });
  assert.equal(waitAction.kind, 'wait_safe');

  const leaveAction = planNextAutoPlayStep(hiddenState, { collectRelics: true, inDanger: false });
  assert.equal(leaveAction.kind, 'leave_closet');
});

test('autoPlayPlanner: recovers from mid-campaign room missing a prerequisite item via BFS backtrack', () => {
  let state = createInitialState(true);
  // Drop player into L2 outgate without valve_handle (sourced in room_16_service)
  state = enterCampaignRoom(state, 'room_17_outgate', null);
  state = {
    ...state,
    campaignObjects: {
      ...state.campaignObjects,
      room_15_passage__mech: 'active',
    },
  };

  const firstAction = planNextAutoPlayStep(state, { collectRelics: true, inDanger: false });
  assert.equal(firstAction.kind, 'interact_object');
  if (firstAction.kind === 'interact_object') {
    assert.equal(firstAction.objectId, 'portal__room_17_outgate__room_15_passage');
  }

  // Step forward until it enters L3 Old Town (room_20_street)
  let steps = 0;
  while (state.currentRoom !== 'room_20_street' && steps < 40) {
    state = executeAutoPlayAction(state, true);
    steps++;
  }
  assert.equal(state.currentRoom, 'room_20_street', 'Should fetch valve_handle, unlock outgate, and reach L3');
  assert.ok(state.collectibles.includes('collectible_02'), 'Should also collect L2 relic along the way');
});
