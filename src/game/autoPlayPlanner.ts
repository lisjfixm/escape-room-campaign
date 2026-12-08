import {
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
} from './campaignData';
import { CODES } from './catalog';
import { GameState, ItemId, RoomId } from './types';

export type AutoPlaySpeed = 1 | 2 | 4;

export interface AutoPlayOptions {
  /** When true, routes through all 6 branch rooms to unlock Hidden Archive True Ending */
  collectRelics: boolean;
  /** Whether a patrol spotlight / watchtower beam is currently threatening the player */
  inDanger?: boolean;
}

export type AutoPlayAction =
  | { kind: 'dismiss_modal'; stepKey: string }
  | { kind: 'submit_l1_keypad'; target: 'key_locker' | 'gate_keypad'; code: string; stepKey: string }
  | { kind: 'submit_campaign_keypad'; roomId: RoomId; code: string; stepKey: string }
  | { kind: 'combine_items'; itemA: ItemId; itemB: ItemId; stepKey: string }
  | { kind: 'continue_next_level'; nextRoom: RoomId; stepKey: string }
  | { kind: 'leave_closet'; stepKey: string }
  | { kind: 'interact_object'; objectId: string; stepKey: string }
  | { kind: 'wait_safe'; stepKey: string }
  | { kind: 'complete'; stepKey: string };

/** Rooms where the room mechanism (keypad) must be unlocked before the stash can be opened */
const MECH_BEFORE_STASH_ROOMS = new Set<RoomId>([
  'room_32_evidence',
  'room_55_office',
  'room_56_booth',
]);

/**
 * Ordered milestone rooms across Chapters 2–6 + Hidden Archive.
 * Each milestone is checked for remaining uncompleted work (item/mech/relic);
 * the planner dynamically BFS-routes to the first incomplete milestone or missing prerequisite.
 */
const CAMPAIGN_MILESTONES_ALL_RELICS: readonly RoomId[] = [
  // L2 Underground Drainage
  'room_10_well',
  'room_11_junction',
  'room_12_pump',
  'room_15_passage',
  'room_16_service',
  'room_17_outgate',
  // L3 Deserted Town
  'room_20_street',
  'room_21_grocery',
  'room_22_alley',
  'room_26_poststorage',
  'room_23_pharmacy',
  'room_27_flat',
  'room_28_station',
  // L4 Police Precinct
  'room_30_lobby',
  'room_31_duty',
  'room_32_evidence',
  'room_33_archive',
  'room_36_mezzanine',
  'room_35_utility',
  'room_37_rooftop',
  // L5 Freight Train
  'room_40_carA',
  'room_41_carB',
  'room_42_gangway',
  'room_43_crew',
  'room_44_reefer',
  'room_45_yard',
  'room_46_tail',
  // L6 Harbor Warehouse
  'room_50_warehouse1',
  'room_51_containers',
  'room_52_hatch',
  'room_53_dock',
  'room_54_plank',
  'room_55_office',
  'room_56_booth',
  'room_57_gate',
  // Hidden Archive (True Ending)
  'room_99_archive',
];

const CAMPAIGN_MILESTONES_MAINLINE: readonly RoomId[] = CAMPAIGN_MILESTONES_ALL_RELICS.filter(
  (r) =>
    r !== 'room_26_poststorage' &&
    r !== 'room_36_mezzanine' &&
    r !== 'room_44_reefer' &&
    r !== 'room_52_hatch' &&
    r !== 'room_99_archive',
);

interface GraphEdge {
  to: RoomId;
  objectId: string;
}

function hasL1Item(state: GameState, itemId: ItemId): boolean {
  return state.inventory.includes(itemId);
}

function hasCampaignItem(state: GameState, itemId: string): boolean {
  return state.campaignItems.includes(itemId);
}

/**
 * Returns currently passable portal edges leaving `roomId` given current `state`.
 */
function getTraversableEdges(state: GameState, roomId: RoomId): GraphEdge[] {
  const edges: GraphEdge[] = [];
  const o = state.objects;
  const co = state.campaignObjects;

  // Bespoke L1 rooms use dedicated door objectIds
  if (roomId === 'room_01_cell') {
    if (o.cell_door === 'open') {
      edges.push({ to: 'room_02_corridor', objectId: 'cell_door' });
    }
    return edges;
  }
  if (roomId === 'room_02_corridor') {
    edges.push({ to: 'room_01_cell', objectId: 'door_cell_entry' });
    edges.push({ to: 'room_06_storage', objectId: 'door_to_storage' });
    if (o.end_gate === 'open') {
      edges.push({ to: 'room_03_guard', objectId: 'end_gate' });
    }
    return edges;
  }
  if (roomId === 'room_03_guard') {
    edges.push({ to: 'room_02_corridor', objectId: 'door_guard_entry' });
    if (o.back_door === 'open') {
      edges.push({ to: 'room_04_yard', objectId: 'back_door' });
    }
    return edges;
  }
  if (roomId === 'room_04_yard') {
    edges.push({ to: 'room_03_guard', objectId: 'door_yard_entry' });
    if (o.fence === 'cut') {
      edges.push({ to: 'room_05_gate', objectId: 'fence' });
    } else if (o.drain_grate === 'cut_open') {
      edges.push({ to: 'room_05_gate', objectId: 'drain_grate' });
    } else if (o.rope_hook_placed === 'placed') {
      edges.push({ to: 'room_05_gate', objectId: 'climb_point' });
    }
    return edges;
  }
  if (roomId === 'room_05_gate') {
    edges.push({ to: 'room_04_yard', objectId: 'door_gate_entry' });
    return edges;
  }

  // Procedural campaign rooms (including room_06_storage & room_99_archive)
  const room = CAMPAIGN_ROOMS[roomId];
  if (!room) return edges;

  for (const conn of room.connections) {
    if (conn.targetRoom === 'room_99_archive' && state.collectibles.length < 6) continue;
    if (conn.requiresMech && co[`${roomId}__mech`] !== 'active') continue;
    if (conn.requiresItem && !hasCampaignItem(state, conn.requiresItem)) continue;
    edges.push({
      to: conn.targetRoom,
      objectId: `portal__${roomId}__${conn.targetRoom}`,
    });
  }
  return edges;
}

/**
 * BFS over currently traversable edges to find the first portal objectId leading from `fromRoom` to `targetRoom`.
 */
export function findNextPortalToRoom(
  state: GameState,
  fromRoom: RoomId,
  targetRoom: RoomId,
): string | null {
  if (fromRoom === targetRoom) return null;
  const visited = new Set<RoomId>([fromRoom]);
  const queue: Array<{ room: RoomId; firstObjectId: string | null }> = [
    { room: fromRoom, firstObjectId: null },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const edges = getTraversableEdges(state, cur.room);
    for (const edge of edges) {
      if (visited.has(edge.to)) continue;
      const firstObj = cur.firstObjectId ?? edge.objectId;
      if (edge.to === targetRoom) return firstObj;
      visited.add(edge.to);
      queue.push({ room: edge.to, firstObjectId: firstObj });
    }
  }
  return null;
}

/**
 * Checks whether a procedural room has an immediately actionable local task (stash / mech / relic / archive pedestal).
 */
function getLocalCampaignAction(
  state: GameState,
  roomId: RoomId,
  collectRelics: boolean,
): AutoPlayAction | null {
  const room = CAMPAIGN_ROOMS[roomId];
  if (!room) return null;
  const co = state.campaignObjects;

  // Special Case 1: Hidden Archive (place all 6 relics -> trigger True Ending)
  if (roomId === 'room_99_archive') {
    for (let i = 0; i < COLLECTIBLE_ORDER.length; i++) {
      const cid = COLLECTIBLE_ORDER[i];
      if (state.collectibles.includes(cid) && !state.placedCollectibles.includes(cid)) {
        return {
          kind: 'interact_object',
          objectId: `archive_slot_${i + 1}`,
          stepKey: 'autoplay.step.placeRelic',
        };
      }
    }
    if (state.placedCollectibles.length === 6) {
      return {
        kind: 'interact_object',
        objectId: 'room_99_archive__mech',
        stepKey: 'autoplay.step.trueEnding',
      };
    }
    return null;
  }

  // Special Case 2: L6 Final Harbor Gate
  if (roomId === 'room_57_gate') {
    if (co['room_57_gate__mech'] !== 'active' && hasCampaignItem(state, 'dock_key_beta')) {
      return {
        kind: 'interact_object',
        objectId: 'room_57_gate__mech',
        stepKey: 'autoplay.step.operateMech',
      };
    }
    if (collectRelics && state.collectibles.length === 6) {
      return {
        kind: 'interact_object',
        objectId: 'portal__room_57_gate__room_99_archive',
        stepKey: 'autoplay.step.enterArchive',
      };
    }
    if (!collectRelics && co['room_57_gate__mech'] === 'active') {
      return {
        kind: 'interact_object',
        objectId: 'room_57_gate__final_exit',
        stepKey: 'autoplay.step.normalEnding',
      };
    }
  }

  // Determine whether stash is blocked until mechanism activates (e.g. keypad-locked safes)
  const stashBlockedByMech =
    MECH_BEFORE_STASH_ROOMS.has(roomId) && co[`${roomId}__mech`] !== 'active';

  // 1. Open stash if not yet opened and requirements met
  if (room.stash) {
    const stashKey = `${roomId}__stash`;
    const needItem = room.stash.givesItem && !hasCampaignItem(state, room.stash.givesItem);
    const stashNotDone = co[stashKey] !== 'open' || Boolean(needItem);
    const hasReq = !room.stash.requiresItem || hasCampaignItem(state, room.stash.requiresItem);
    if (stashNotDone && !stashBlockedByMech && hasReq) {
      return {
        kind: 'interact_object',
        objectId: stashKey,
        stepKey: 'autoplay.step.searchStash',
      };
    }
  }

  // 2. Activate mechanism if not yet active and requirements met
  if (room.mechanism && room.mechanism.kind !== 'archive_console') {
    const mechKey = `${roomId}__mech`;
    const hasReq = !room.mechanism.requiresItem || hasCampaignItem(state, room.mechanism.requiresItem);
    if (co[mechKey] !== 'active' && hasReq) {
      return {
        kind: 'interact_object',
        objectId: mechKey,
        stepKey:
          room.mechanism.kind === 'keypad'
            ? 'autoplay.step.openKeypad'
            : 'autoplay.step.operateMech',
      };
    }
  }

  // 3. Collect hidden relic if present in room and accessible
  if (room.collectibleId && !state.collectibles.includes(room.collectibleId)) {
    const mechReady = !room.mechanism || co[`${roomId}__mech`] === 'active';
    if (mechReady) {
      return {
        kind: 'interact_object',
        objectId: room.collectibleId,
        stepKey: 'autoplay.step.collectRelic',
      };
    }
  }

  return null;
}

/**
 * Checks if a milestone room still has uncompleted required progress.
 */
function roomNeedsWork(state: GameState, roomId: RoomId, collectRelics: boolean): boolean {
  const room = CAMPAIGN_ROOMS[roomId];
  if (!room) return false;
  const co = state.campaignObjects;

  if (roomId === 'room_99_archive') {
    return state.endingType !== 'true';
  }
  if (roomId === 'room_57_gate') {
    if (co['room_57_gate__mech'] !== 'active') return true;
    return !collectRelics;
  }
  if (room.stash?.givesItem && !hasCampaignItem(state, room.stash.givesItem)) {
    return true;
  }
  if (collectRelics && room.collectibleId && !state.collectibles.includes(room.collectibleId)) {
    return true;
  }
  // Check if mechanism blocks a forward/exit connection or relic
  if (room.mechanism && co[`${roomId}__mech`] !== 'active') {
    const blocksSomething =
      Boolean(room.collectibleId && collectRelics) ||
      MECH_BEFORE_STASH_ROOMS.has(roomId) ||
      room.connections.some((c) => c.requiresMech);
    if (blocksSomething) return true;
  }
  return false;
}

/**
 * Resolves any missing prerequisite item's sourceRoom recursively so we never get stuck on a locked room.
 */
function resolveMissingItemSource(
  state: GameState,
  roomId: RoomId,
  depth = 0,
): RoomId | null {
  if (depth > 8) return null;
  const room = CAMPAIGN_ROOMS[roomId];
  if (!room) return null;

  const missingItemIds: string[] = [];
  if (room.stash?.requiresItem && !hasCampaignItem(state, room.stash.requiresItem)) {
    missingItemIds.push(room.stash.requiresItem);
  }
  if (room.mechanism?.requiresItem && !hasCampaignItem(state, room.mechanism.requiresItem)) {
    missingItemIds.push(room.mechanism.requiresItem);
  }
  for (const conn of room.connections) {
    if (conn.requiresItem && !hasCampaignItem(state, conn.requiresItem)) {
      missingItemIds.push(conn.requiresItem);
    }
  }

  for (const itemId of missingItemIds) {
    const meta = CAMPAIGN_ITEMS_META[itemId];
    if (meta && meta.sourceRoom !== roomId) {
      const deeper = resolveMissingItemSource(state, meta.sourceRoom, depth + 1);
      return deeper ?? meta.sourceRoom;
    }
  }
  return null;
}

/**
 * Plans the next step inside L1 bespoke rooms (room_01_cell .. room_05_gate).
 */
function planL1Step(state: GameState, options: AutoPlayOptions): AutoPlayAction {
  const o = state.objects;

  switch (state.currentRoom) {
    case 'room_01_cell': {
      if (o.toilet_tank === 'closed') {
        return { kind: 'interact_object', objectId: 'toilet_tank', stepKey: 'autoplay.step.inspectProp' };
      }
      if (o.metal_sliver === 'inplace') {
        return { kind: 'interact_object', objectId: 'toilet_tank', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.mat === 'laid') {
        return { kind: 'interact_object', objectId: 'mat', stepKey: 'autoplay.step.rollMat' };
      }
      if (o.bed_board === 'closed') {
        return { kind: 'interact_object', objectId: 'bed_board', stepKey: 'autoplay.step.pryBoard' };
      }
      if (o.half_key === 'inplace') {
        return { kind: 'interact_object', objectId: 'bed_board', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.hook === 'inplace') {
        return { kind: 'interact_object', objectId: 'hook', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.meal_slot === 'closed') {
        return { kind: 'interact_object', objectId: 'meal_slot', stepKey: 'autoplay.step.openHatch' };
      }
      if (o.cell_door === 'closed') {
        return { kind: 'interact_object', objectId: 'meal_slot', stepKey: 'autoplay.step.unlockDoor' };
      }
      return { kind: 'interact_object', objectId: 'cell_door', stepKey: 'autoplay.step.nextRoom' };
    }

    case 'room_02_corridor': {
      // Stealth response: duck into closet if patrol spotlight sweeps nearby
      if (state.isHidingInCloset) {
        if (options.inDanger) {
          return { kind: 'wait_safe', stepKey: 'autoplay.step.waitSpotlight' };
        }
        return { kind: 'leave_closet', stepKey: 'autoplay.step.leaveCloset' };
      }
      if (options.inDanger) {
        return { kind: 'interact_object', objectId: 'closet', stepKey: 'autoplay.step.hideCloset' };
      }

      // Optional L1 branch room for Relic #1 (collectible_01)
      if (options.collectRelics && !state.collectibles.includes('collectible_01')) {
        return {
          kind: 'interact_object',
          objectId: 'door_to_storage',
          stepKey: 'autoplay.step.visitBranch',
        };
      }

      if (o.floor_grate === 'covered') {
        return { kind: 'interact_object', objectId: 'floor_grate', stepKey: 'autoplay.step.inspectProp' };
      }
      if (o.half_key_2 === 'inplace') {
        return { kind: 'interact_object', objectId: 'floor_grate', stepKey: 'autoplay.step.takeItem' };
      }
      if (hasL1Item(state, 'half_key') && hasL1Item(state, 'half_key_2') && !hasL1Item(state, 'repaired_key')) {
        return {
          kind: 'combine_items',
          itemA: 'half_key',
          itemB: 'half_key_2',
          stepKey: 'autoplay.step.combineItems',
        };
      }
      if (o.board_padlock === 'locked') {
        // Ensure we have half_key from cell if someone skipped
        if (!hasL1Item(state, 'repaired_key') && !hasL1Item(state, 'half_key')) {
          return { kind: 'interact_object', objectId: 'door_cell_entry', stepKey: 'autoplay.step.backtrack' };
        }
        return { kind: 'interact_object', objectId: 'board_padlock', stepKey: 'autoplay.step.unlockDoor' };
      }
      if (o.guard_key === 'inplace') {
        return { kind: 'interact_object', objectId: 'board_padlock', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.end_gate === 'closed') {
        return { kind: 'interact_object', objectId: 'end_gate', stepKey: 'autoplay.step.unlockDoor' };
      }
      return { kind: 'interact_object', objectId: 'end_gate', stepKey: 'autoplay.step.nextRoom' };
    }

    case 'room_03_guard': {
      if (o.key_locker === 'locked') {
        return { kind: 'interact_object', objectId: 'key_locker', stepKey: 'autoplay.step.openKeypad' };
      }
      if (o.main_key === 'inplace') {
        return { kind: 'interact_object', objectId: 'key_locker', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.master_key === 'inplace') {
        return { kind: 'interact_object', objectId: 'key_locker', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.screwdriver === 'inplace') {
        return { kind: 'interact_object', objectId: 'screwdriver', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.hidden_drawer === 'closed') {
        return { kind: 'interact_object', objectId: 'hidden_drawer', stepKey: 'autoplay.step.searchStash' };
      }
      if (o.key_card === 'inplace') {
        return { kind: 'interact_object', objectId: 'hidden_drawer', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.back_door === 'closed') {
        return { kind: 'interact_object', objectId: 'back_door', stepKey: 'autoplay.step.unlockDoor' };
      }
      return { kind: 'interact_object', objectId: 'back_door', stepKey: 'autoplay.step.nextRoom' };
    }

    case 'room_04_yard': {
      if (o.toolbox === 'locked') {
        if (!hasL1Item(state, 'screwdriver') && !hasL1Item(state, 'master_key') && !hasL1Item(state, 'pliers')) {
          return { kind: 'interact_object', objectId: 'door_yard_entry', stepKey: 'autoplay.step.backtrack' };
        }
        return { kind: 'interact_object', objectId: 'toolbox', stepKey: 'autoplay.step.searchStash' };
      }
      if (o.wire_cutter === 'inplace') {
        return { kind: 'interact_object', objectId: 'toolbox', stepKey: 'autoplay.step.takeItem' };
      }
      if (o.breaker === 'on') {
        return { kind: 'interact_object', objectId: 'breaker', stepKey: 'autoplay.step.operateMech' };
      }
      if (o.fence === 'intact') {
        return { kind: 'interact_object', objectId: 'fence', stepKey: 'autoplay.step.cutFence' };
      }
      return { kind: 'interact_object', objectId: 'fence', stepKey: 'autoplay.step.nextRoom' };
    }

    case 'room_05_gate': {
      if (o.key_slots !== 'inserted') {
        if (!hasL1Item(state, 'main_key') || !hasL1Item(state, 'master_key')) {
          return { kind: 'interact_object', objectId: 'door_gate_entry', stepKey: 'autoplay.step.backtrack' };
        }
        return { kind: 'interact_object', objectId: 'key_slots', stepKey: 'autoplay.step.insertKeys' };
      }
      if (o.keypad !== 'unlocked') {
        return { kind: 'interact_object', objectId: 'keypad', stepKey: 'autoplay.step.openKeypad' };
      }
      return { kind: 'interact_object', objectId: 'main_gate', stepKey: 'autoplay.step.escapeChapter' };
    }

    default:
      return { kind: 'complete', stepKey: 'autoplay.step.complete' };
  }
}

/**
 * Master pure planner: given ANY GameState across all 47 rooms, returns the exact next
 * deterministic AutoPlayAction without mutating state.
 */
export function planNextAutoPlayStep(
  state: GameState,
  options: AutoPlayOptions = { collectRelics: true, inDanger: false },
): AutoPlayAction {
  // 1. Handle game-over / chapter-clear screens
  if (state.phase === 'gameover') {
    if (
      state.endingType === 'chapter_clear' &&
      state.victorySnapshot?.nextLevelStartRoom
    ) {
      return {
        kind: 'continue_next_level',
        nextRoom: state.victorySnapshot.nextLevelStartRoom,
        stepKey: 'autoplay.step.nextChapter',
      };
    }
    return { kind: 'complete', stepKey: 'autoplay.step.complete' };
  }

  // 2. Handle active modals (keypads -> auto-enter code; clues / notebook -> dismiss)
  if (state.activeModal) {
    if (state.activeModal.type === 'keypad') {
      const target = state.activeModal.target;
      return {
        kind: 'submit_l1_keypad',
        target,
        code: CODES[target],
        stepKey: 'autoplay.step.enterCode',
      };
    }
    if (state.activeModal.type === 'campaign_keypad') {
      return {
        kind: 'submit_campaign_keypad',
        roomId: state.activeModal.roomId,
        code: state.activeModal.expectedCode,
        stepKey: 'autoplay.step.enterCode',
      };
    }
    return { kind: 'dismiss_modal', stepKey: 'autoplay.step.readClue' };
  }

  // 3. Handle L1 bespoke 5 rooms
  if (
    state.currentRoom === 'room_01_cell' ||
    state.currentRoom === 'room_02_corridor' ||
    state.currentRoom === 'room_03_guard' ||
    state.currentRoom === 'room_04_yard' ||
    state.currentRoom === 'room_05_gate'
  ) {
    return planL1Step(state, options);
  }

  // 4. Special handling for L1 branch room_06_storage: finish relic, then return to corridor
  if (state.currentRoom === 'room_06_storage') {
    const local = getLocalCampaignAction(state, 'room_06_storage', options.collectRelics);
    if (local) return local;
    return {
      kind: 'interact_object',
      objectId: 'portal__room_06_storage__room_02_corridor',
      stepKey: 'autoplay.step.returnCorridor',
    };
  }

  // 5. Procedural campaign rooms (L2..L6 + Hidden Archive): execute local work first
  const localAction = getLocalCampaignAction(state, state.currentRoom, options.collectRelics);
  if (localAction) return localAction;

  // 6. Determine single deterministic goal from ordered milestones (zero oscillation)
  const milestones = options.collectRelics
    ? CAMPAIGN_MILESTONES_ALL_RELICS
    : CAMPAIGN_MILESTONES_MAINLINE;

  // Prefer milestones in or after the current room's chapter first (so mid-campaign starts advance naturally),
  // then fall back to earlier milestones if any earlier chapter relic/item is still needed.
  const curLevelId = CAMPAIGN_ROOMS[state.currentRoom]?.levelId;
  const firstInChapterIdx = milestones.findIndex(
    (r) => CAMPAIGN_ROOMS[r]?.levelId === curLevelId,
  );
  const orderedMilestones: RoomId[] =
    firstInChapterIdx > 0
      ? [...milestones.slice(firstInChapterIdx), ...milestones.slice(0, firstInChapterIdx)]
      : [...milestones];

  for (const targetRoom of orderedMilestones) {
    if (!roomNeedsWork(state, targetRoom, options.collectRelics)) continue;

    // If this milestone needs a prerequisite item first, route to that item's sourceRoom
    const prereqRoom = resolveMissingItemSource(state, targetRoom);
    const desiredGoal = prereqRoom ?? targetRoom;
    if (desiredGoal === state.currentRoom) continue;

    const portalObj = findNextPortalToRoom(state, state.currentRoom, desiredGoal);
    if (portalObj) {
      const destMeta = CAMPAIGN_ROOMS[desiredGoal];
      return {
        kind: 'interact_object',
        objectId: portalObj,
        stepKey: prereqRoom
          ? 'autoplay.step.fetchItem'
          : destMeta?.isBranch
            ? 'autoplay.step.visitBranch'
            : 'autoplay.step.nextRoom',
      };
    }
  }

  // 7. Fallback: if current room itself has a missing prerequisite item, go fetch it
  const missingSource = resolveMissingItemSource(state, state.currentRoom);
  if (missingSource && missingSource !== state.currentRoom) {
    const portalObj = findNextPortalToRoom(state, state.currentRoom, missingSource);
    if (portalObj) {
      return { kind: 'interact_object', objectId: portalObj, stepKey: 'autoplay.step.fetchItem' };
    }
  }

  // 8. Fallback: take any forward/level-exit portal from current room
  const curRoom = CAMPAIGN_ROOMS[state.currentRoom];
  if (curRoom) {
    const forward = curRoom.connections.find((c) => c.isLevelExit) ?? curRoom.connections[0];
    if (forward) {
      return {
        kind: 'interact_object',
        objectId: `portal__${state.currentRoom}__${forward.targetRoom}`,
        stepKey: 'autoplay.step.nextRoom',
      };
    }
  }

  return { kind: 'complete', stepKey: 'autoplay.step.complete' };
}
